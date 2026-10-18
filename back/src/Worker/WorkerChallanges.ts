import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js";
import { randomUUID } from "node:crypto";
import { challengeQueue, connection, kataDetailsQueue, userCompletedQueue } from "../Config/redis.js";

console.log(" [WorkerInit] WorkerChallanges rodando...");

export const WorkerChallanges = new Worker(challengeQueue.name, async (job: Job) => {
    console.log(` [WorkerChallanges] Job recebido ID: ${job.id}`);

    try {
        if (job.name === 'ProcessamentoDesafio') {
            const { username, id_user } = job.data;

            if (!username || !id_user) {
                console.log('[WorkerChallanges] Erro: username ou id_user ausentes');
                return;
            }

            const URL_USER = `https://www.codewars.com/api/v1/users/${username}/code-challenges/completed`;
            const response = await fetch(URL_USER);
            const dadoU = await response.json();

            if (!dadoU.data || !Array.isArray(dadoU.data)) {
                console.log(' [WorkerChallanges] Nenhum desafio retornado da API.');
                return;
            }

            for (const { id: id_challange, name: name_kata } of dadoU.data) {
                await prisma.challanges.upsert({
                    where: { id_challange },
                    create: {
                        id: randomUUID(),
                        id_challange,
                        name_kata,
                    },
                    update: {
                        name_kata,
                    }
                });

                await kataDetailsQueue.add('Desafios', { kata_id: id_challange });
            }

            console.log(`[CASCATA] Repassando dadoU e id_user para o WorkerUserCompleted...`);
            await userCompletedQueue.add('ProcessamentoDesafioUsuario', { dadoU, id_user });
        }
    } catch (error) {
        console.error(' [WorkerChallanges Error]:', error);
        throw error;
    }
}, { connection });
