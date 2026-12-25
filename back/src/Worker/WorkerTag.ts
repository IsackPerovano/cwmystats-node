import { prisma } from '../Config/prisma.js';
import { challengeTagQueue, etapa, tagQueue, worker } from '../Config/redis.js';
import type { Details } from '../Service/Codewars.js';

export const WorkerTag = worker(tagQueue, async job => {
    const details: Details[] = job.data.details;
    const names = [...new Set(details.flatMap(k => k.tags))];
    if (names.length) {
        await prisma.tags.createMany({
            data: names.map(tag_name => ({ tag_name })), skipDuplicates: true,
        });
    }
    await etapa(challengeTagQueue, 'ProcessamentoDesafioTags', { details });
});
