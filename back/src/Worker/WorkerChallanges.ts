import { prisma } from '../Config/prisma.js';
import { challengeQueue, etapa, kataDetailsQueue, userCompletedQueue, worker } from '../Config/redis.js';
import { pagina } from '../Service/Codewars.js';

export const WorkerChallanges = worker(challengeQueue, async job => {
    const { username, id_user, token, page } = job.data;
    const { data, totalItems, totalPages } = await pagina(username, page);
    const ready = await prisma.challanges.findMany({
        where: { id_challange: { in: data.map(k => k.id) }, details_ready: true },
        select: { id_challange: true },
    });
    const known = new Set(ready.map(k => k.id_challange));
    const missing = data.filter(k => !known.has(k.id));
    if (missing.length) {
        await prisma.challanges.createMany({
            data: missing.map(k => ({ id_challange: k.id, name_kata: k.name })),
            skipDuplicates: true,
        });
        for (let i = 0; i < missing.length; i += 20) {
            await etapa(kataDetailsQueue, 'Desafios', {
                ids: missing.slice(i, i + 20).map(k => k.id),
            });
        }
    }
    const rows = data.length ? await etapa(userCompletedQueue, 'ProcessamentoDesafioUsuario',
        { id_user, token, data }) : 0;
    return { totalItems, totalPages, rows };
});
