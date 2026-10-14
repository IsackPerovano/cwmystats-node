import { Worker, Job } from "bullmq";
import { randomUUID } from "node:crypto";
import { prisma } from "../Config/prisma.js";
import { myQueue, connection } from "../Config/redis.js";

console.log("[WorkerInit] WorkerUser carregado no Node.js");

export const WorkerUser = new Worker('cwmystats', async (job: Job) => {
    console.log(`[WorkerUser] Entrei no worker | Job ID: ${job.id}`);

    try {
        if (job.name === 'ProcessamentoUsuario') {
            const { username } = job.data;

            if (!username) {
                console.log('[WorkerUser] Erro: username veio vazio');
                return; 
            }

            let user = await prisma.user.findFirst({
                where: {
                    nome_user: username
                }
            });

            if (!user) {
                const id_user = randomUUID();
                user = await prisma.user.create({
                    data: {
                        id_user: id_user,
                        nome_user: username
                    }
                });
                console.log(`[SUPABASE] Novo usuário criado: ${user.nome_user} (${user.id_user})`);
            } else {
                console.log(`[SUPABASE] Usuário já existente: ${user.nome_user} (${user.id_user})`);
            }

            console.log(` [CASCATA] Disparando próximos jobs no Redis...`);
            await myQueue.add('ProcessamentoDesafio', { username, id_user: user.id_user });
        }
    } catch (error) {
        console.error(' [Worker database error: ]', error);
        throw error;
    }
}, { connection });