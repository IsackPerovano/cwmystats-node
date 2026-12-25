import { randomUUID } from 'node:crypto';
import { prisma } from '../Config/prisma.js';
import { challengeQueue, etapa, userQueue, worker } from '../Config/redis.js';

type PageResult = { totalPages: number; totalItems: number; rows: number };

export async function importar(username: string) {
    const token = randomUUID();
    // A mesma linha serializa o início da importação e a limpeza pelo Cron.
    const id = await prisma.$transaction(async tx => {
        const [user] = await tx.$queryRaw<{ id_user: string }[]>`
            INSERT INTO "User" (nome_user, import_id, expires_at)
            VALUES (${username}, ${token}::uuid, NULL)
            ON CONFLICT (nome_user) DO UPDATE SET expires_at = NULL, import_id = excluded.import_id
            WHERE "User".expires_at IS NULL OR "User".expires_at <= now()
            RETURNING id_user
        `;
        if (!user) return null;
        // Reinicia apenas as resoluções do usuário vencido ou incompleto.
        await tx.user_Completed.deleteMany({ where: { user_id: user.id_user } });
        return user.id_user;
    });
    if (!id) return;

    let expected: PageResult | undefined;
    let page = 0;
    let rows = 0;
    do {
        const result: PageResult = await etapa(challengeQueue, 'ProcessamentoDesafio',
            { username, id_user: id, token, page });
        expected ??= result;
        if (result.totalItems !== expected.totalItems || result.totalPages !== expected.totalPages) {
            throw new Error('Histórico mudou durante a importação');
        }
        rows += result.rows;
        page++;
    } while (page < expected.totalPages);

    const updated = await prisma.$executeRaw`
        UPDATE "User" SET expires_at = clock_timestamp() + interval '24 hours', import_id = NULL
        WHERE id_user = ${id}::uuid AND import_id = ${token}::uuid
        AND (SELECT count(DISTINCT challange_id) = ${expected.totalItems} AND count(*) = ${rows}
             FROM "User_Completed" WHERE user_id = ${id}::uuid)
    `;
    if (updated !== 1) throw new Error('Importação incompleta ou substituída');
}

export const WorkerUser = worker(userQueue, job => importar(job.data.username));
