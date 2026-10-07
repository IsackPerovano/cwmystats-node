import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js"
import { randomUUID } from "node:crypto";
import { myQueue } from "../Config/redis.js";

const worker = new Worker('cwmystats', async (job:Job) => {
    const { dadoU } = job.data
    const { id_user } = job.data

    if(job.name === 'ProcessamentoDesafioUsuario'){    
        let number = randomUUID();

        const tags = await prisma.user_Completed.upsert({
            where: {
                challange_id: dadoU.id,
            },
            create: {
                id: number,
                challange_id: dadoU,
                user_id: id_user,
                language: dadoU.completedLanguages[0],
                completedAt: dadoU.completedAt
            },
            update: {},
})}})import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js"
import { randomUUID } from "node:crypto";
import { myQueue } from "../Config/redis.js";

const worker = new Worker('cwmystats', async (job:Job) => {
    const { dadoU } = job.data
    const { id_user } = job.data

    if(job.name === 'ProcessamentoDesafioUsuario'){    
        let number = randomUUID();

        const tags = await prisma.user_Completed.upsert({
            where: {
                challange_id: dadoU.id,
            },
            create: {
                id: number,
                challange_id: dadoU,
                user_id: id_user,
                language: dadoU.completedLanguages[0],
                completedAt: dadoU.completedAt
            },
            update: {},
})}})