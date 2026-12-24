import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import test from 'node:test';
import { once } from 'node:events';
import express from 'express';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

test('cascata com PostgreSQL em memória e filas locais isoladas', { timeout: 240000 }, async t => {
    const db = await PGlite.create();
    const port = 20000 + Math.floor(Math.random() * 20000);
    const socket = new PGLiteSocketServer({ db, port, host: '127.0.0.1', maxConnections: 5 });
    await socket.start();
    process.env.DATABASE_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres`;
    process.env.DIRECT_URL = process.env.DATABASE_URL;
    process.env.REDIS_URL = 'redis://127.0.0.1:6379';
    process.env.QUEUE_PREFIX = 'test-' + randomUUID();
    const schema = execFileSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate',
        'diff', '--from-empty', '--to-schema', 'prisma/schema.prisma', '--script'], { encoding: 'utf8' });
    await db.exec(schema);
    await db.exec(readFileSync('sql/prepare.sql', 'utf8'));
    const cleanup = readFileSync('sql/cron.sql', 'utf8').split('$cleanup$')[1]!;
    const { prisma } = await import('../src/Config/prisma.js');
    const queues = await import('../src/Config/redis.js');
    const { router } = await import('../src/Router/router.js');
    const { consulta, consultaDinamica } = await import('../src/Service/Consultas.js');
    const { Processamento } = await import('../src/Service/UserService.js');
    const { importar } = await import('../src/Worker/WorkerUser.js');
    await import('../src/Worker/WorkerChallanges.js');
    await import('../src/Worker/Challlange.js');
    await import('../src/Worker/WorkerChallanges2.js');
    await import('../src/Worker/WorkerTag.js');
    await import('../src/Worker/WorkerTagChallanges.js');
    await import('../src/Worker/WorkerUserCompleted.js');
    const app = express().use(express.json()).use(router);
    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const http = globalThis.fetch;
    t.after(async () => {
        globalThis.fetch = http;
        server.close();
        await queues.closeQueues();
        await prisma.$disconnect();
        await socket.stop();
        await db.close();
    });
    const requests = (username: string) => {
        const address = server.address();
        assert(address && typeof address === 'object');
        return http(`http://127.0.0.1:${address.port}/pesquisar`, {
            method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username }),
        });
    };
    let total = 2;
    let pages = 0;
    let details = 0;
    let failPage = -1;
    globalThis.fetch = async url => {
        const endpoint = new URL(String(url));
        assert.equal(endpoint.hostname, 'www.codewars.com');
        if (!endpoint.pathname.endsWith('/completed')) {
            details++;
            const id = endpoint.pathname.split('/').pop();
            return Response.json({ id, rank: { id: -5 }, category: 'algorithms', tags: ['Math', 'Math', 'Logic'] });
        }
        pages++;
        const page = Number(endpoint.searchParams.get('page'));
        if (page === failPage) return new Response(null, { status: 400 });
        const data = Array.from({ length: Math.min(total - page * 100, 100) }, (_, index) => ({
            id: String(page * 100 + index), name: 'kata', completedAt: '2025-01-01T12:00:00Z',
            completedLanguages: ['python', 'javascript'],
        }));
        return Response.json({ totalItems: total, totalPages: Math.ceil(total / 100), data });
    };
    async function idle() {
        for (let i = 0; i < 1500; i++) {
            if (!await queues.userQueue.count() && !await queues.userQueue.getActiveCount()) return;
            await sleep(100);
        }
        assert.fail('Tempo esgotado');
    }

    await t.test('pesquisas simultâneas e limite por IP', async () => {
        console.log('API local', server.address());
        const responses = await Promise.all(Array.from({ length: 4 }, () => requests('alice')));
        for (const response of responses) assert.equal((await response.json()).con, null);
        assert.equal(await queues.userQueue.count(), 1);
        for (let i = 0; i < 6; i++) await requests('alice');
        assert.equal((await requests('alice')).status, 429);
        await queues.startWorkers();
        await idle();
        assert.equal(pages, 1);
        assert.equal(details, 2);
        assert.equal(await prisma.challanges_Tags.count(), 4);
        assert.equal(await prisma.user_Completed.count(), 4);
    });
    await t.test('validade e reimportação sem duplicar katas', async () => {
        const user = await prisma.user.findUniqueOrThrow({ where: { nome_user: 'alice' } });
        assert(Math.abs(user.expires_at!.getTime() - Date.now() - 86400000) < 30000);
        assert(await consulta('alice'));
        await importar('alice');
        assert.equal(pages, 1);
        await prisma.user.update({ where: { nome_user: 'alice' }, data: { expires_at: new Date(0) } });
        assert.equal(await consulta('alice'), null);
        await Processamento('alice');
        await idle();
        assert.equal(pages, 2);
        assert.equal(details, 2);
        assert.equal(await prisma.user_Completed.count(), 4);
    });
    await t.test('falha, tentativas, ocultação parcial e nova pesquisa', async () => {
        total = 101;
        failPage = 1;
        await db.exec(`INSERT INTO "Challanges" (id_challange, details_ready)
            SELECT i::text, true FROM generate_series(2,11000) i`);
        const before = pages;
        await Processamento('bob');
        await idle();
        assert.equal(pages - before, 6);
        assert.equal(await consulta('bob'), null);
        assert.equal((await consultaDinamica('bob') as { total: number }).total, 0);
        await db.exec(cleanup);
        assert.equal(await prisma.user.count(), 2);
        failPage = -1;
        await Processamento('bob');
        await idle();
        assert.equal((await consultaDinamica('bob') as { total: number }).total, 101);
    });
    await t.test('11.001 katas em 111 páginas, duas linguagens e limpeza em cascata', async () => {
        total = 11001;
        const before = pages;
        await Processamento('large');
        await idle();
        assert.equal(pages - before, 111);
        assert.equal(details, 2);
        assert.equal((await consultaDinamica('large') as { total: number }).total, total);
        assert.equal(await prisma.user_Completed.count(), 22002 + 206);
        await prisma.user.update({ where: { nome_user: 'large' }, data: { expires_at: new Date(0) } });
        await db.exec(cleanup);
        assert.equal(await prisma.user_Completed.count(), 206);
        assert.equal(await prisma.challanges.count(), total);
        assert.equal(await prisma.challanges_Tags.count(), 4);
        assert.equal(await prisma.tags.count(), 2);
    });
});
