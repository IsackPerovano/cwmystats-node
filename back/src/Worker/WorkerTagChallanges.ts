import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js";
import { randomUUID } from "node:crypto";
import { challengeTagQueue, connection } from "../Config/redis.js";

export const WorkerTagChallanges = new Worker(challengeTagQueue.name, async (job: Job) => {
    if (job.name !== 'ProcessamentoDesafioTags') {
        throw new Error(`Job não suportado na fila de relações desafio-tag: ${job.name}`);
    }

    const { kata_id, id_tag } = job.data;
    if (typeof kata_id !== 'string' || !kata_id || typeof id_tag !== 'string' || !id_tag) {
        throw new Error('Job de relação desafio-tag inválido: kata_id ou id_tag ausente');
    }

    const existingRelation = await prisma.challanges_Tags.findFirst({
        where: { challange_id: kata_id, tags_id: id_tag },
        select: { id: true },
    });

    if (!existingRelation) {
        await prisma.challanges_Tags.create({
            data: {
                id: randomUUID(),
                challange_id: kata_id,
                tags_id: id_tag,
            },
        });
    }
}, { connection });
