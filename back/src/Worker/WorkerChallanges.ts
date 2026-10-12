import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js"
import { randomUUID } from "node:crypto";
import { myQueue } from "../Config/redis.js";
import { connection } from "../Config/redis.js";


export const WorkerChallanges = new Worker('cwmystats', async(job: Job) => {
    const { username } = job.data;
    const { dadoC } = job.data;

    if(job.name === 'ProcessamentoDesafio'){

    const URL_USER = `https://www.codewars.com/api/v1/users/${username}/code-challenges/completed`;
    const response = await fetch(URL_USER);
    const dadoU = await response.json(); 
    
    for(const {id: id_challange, name: name_kata} of dadoU.data){
        let id_c = id_challange;
        let name_k = name_kata;
        let number = randomUUID();

        const challenges = await prisma.challanges.upsert({
                where: {
                    id_challange: id_c,
            },
                create: {
                    id: number, 
                    id_challange: id_c, 
                    name_kata: name_k,
            },

                update: {
                    category: dadoC.category,
                    rank: dadoC.rank.name,
                },
        })
        
            await myQueue.add('Desafios', { kata_id: id_challange });
              await myQueue.add('ProcessamentoDesafioUsuario', { dadoU });
}}}, { connection })