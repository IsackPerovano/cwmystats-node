import { prisma } from '../Config/prisma.js';
import { challengeTagQueue, worker } from '../Config/redis.js';
import type { Details } from '../Service/Codewars.js';

export const WorkerTagChallanges = worker(challengeTagQueue, async job => {
    const details: Details[] = job.data.details;
    const tags = await prisma.tags.findMany({
        where: { tag_name: { in: details.flatMap(k => k.tags) } },
    });
    const ids = new Map(tags.map(tag => [tag.tag_name, tag.id]));
    const links = details.flatMap(k => k.tags.map(name => {
        const tags_id = ids.get(name);
        if (!tags_id) throw new Error('Tag ausente');
        return { challange_id: k.id, tags_id };
    }));
    await prisma.$transaction(async tx => {
        if (links.length) await tx.challanges_Tags.createMany({ data: links, skipDuplicates: true });
        await tx.challanges.updateMany({
            where: { id_challange: { in: details.map(k => k.id) } },
            data: { details_ready: true },
        });
    });
});
