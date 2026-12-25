import { prisma } from '../Config/prisma.js';
import { userCompletedQueue, worker } from '../Config/redis.js';
import type { Kata } from '../Service/Codewars.js';

export const WorkerUserCompleted = worker(userCompletedQueue, async job => {
    const { id_user, token, data } = job.data;
    const rows = (data as Kata[]).flatMap(k =>
        [...new Set(k.completedLanguages)].map(language => ({
            user_id: id_user, challange_id: k.id, language, completedAt: new Date(k.completedAt),
        })));
    await prisma.$transaction(async tx => {
        // Um job atrasado não pode escrever em uma nova geração do mesmo usuário.
        const current = await tx.$queryRaw<unknown[]>`
            SELECT 1 FROM "User" WHERE id_user = ${id_user}::uuid AND import_id = ${token}::uuid FOR UPDATE
        `;
        if (!current.length) throw new Error('Importação substituída');
        for (let i = 0; i < rows.length; i += 500) {
            await tx.user_Completed.createMany({ data: rows.slice(i, i + 500), skipDuplicates: true });
        }
    });
    return rows.length;
});
