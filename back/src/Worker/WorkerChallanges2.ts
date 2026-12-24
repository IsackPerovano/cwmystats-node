import { prisma } from '../Config/prisma.js';
import { challengeUpdateQueue, etapa, tagQueue, worker } from '../Config/redis.js';
import type { Details } from '../Service/Codewars.js';

export const WorkerChallanges2 = worker(challengeUpdateQueue, async job => {
    const details: Details[] = job.data.details;
    const batch = details.map(k => ({ id: k.id, category: k.category, rank: k.rank?.id ?? null }));
    await prisma.$executeRaw`
        UPDATE "Challanges" c SET category = d.category, rank = d.rank
        FROM jsonb_to_recordset(${JSON.stringify(batch)}::jsonb) AS d(id text, category text, rank smallint)
        WHERE c.id_challange = d.id
    `;
    await etapa(tagQueue, 'ProcessamentoTag', { details });
});
