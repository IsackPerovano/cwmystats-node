import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js"
import { randomUUID } from "node:crypto";
import { myQueue } from "../Config/redis.js";
import { connection } from "../Config/redis.js";

export const WorkerTag = new Worker('cwmystats', async (job:Job) => {
    const { dadoC } = job.data

    if(job.name === 'ProcessamentoTag'){    

    for(const {tags: tag} of dadoC){
        let t = tag;
        let id_tag = randomUUID();

        const tags = await prisma.tags.upsert({
            where: {
                tag_name: t,
            },
            create: {
                id: id_tag,
                tag_name: t,
            },
            update: {},
        })

        await myQueue.add('ProcessamentoDesafioTags', {id_tag});
}}}, { connection })