import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js"
import { randomUUID } from "node:crypto";
import { myQueue } from "../Config/redis.js";
import { connection } from "../Config/redis.js";

export const WorkerTagChallanges = new Worker('cwmystats', async (job:Job) => {
    const { kata_id } = job.data
    const {id_tag} = job.data

    if(job.name === 'ProcessamentoDesafioTags'){    

    const tags = await prisma.challanges_Tags.upsert({
        where: {
            id: id_tag
        },
        create: {
            id: id_tag,
            challange_id: kata_id,
        },
        update: {},  
})}}, { connection })