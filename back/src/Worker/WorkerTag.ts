import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js";
import { randomUUID } from "node:crypto";
import { challengeTagQueue, connection, tagQueue } from "../Config/redis.js";

export const WorkerTag = new Worker(tagQueue.name, async (job: Job) => {
    if (job.name !== 'ProcessamentoTag') {
        throw new Error(`Job não suportado na fila de tags: ${job.name}`);
    }

    const { kata_id, dadoC } = job.data;
    if (typeof kata_id !== 'string' || !kata_id || !Array.isArray(dadoC?.tags)) {
        throw new Error('Job de tags inválido: kata_id ou dadoC.tags ausente');
    }

    for (const tagName of dadoC.tags) {
        if (typeof tagName !== 'string' || !tagName.trim()) continue;

        const tag = await prisma.tags.upsert({
            where: { tag_name: tagName.trim() },
            create: { id: randomUUID(), tag_name: tagName.trim() },
            update: {},
        });

        await challengeTagQueue.add('ProcessamentoDesafioTags', {
            kata_id,
            id_tag: tag.id,
        });
    }
}, { connection });
