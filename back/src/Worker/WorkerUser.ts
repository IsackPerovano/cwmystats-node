import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js";
import { challengeQueue, connection, userQueue } from "../Config/redis.js";

console.log("[WorkerInit] WorkerUser carregado no Node.js");

export const WorkerUser = new Worker(userQueue.name, async (job: Job) => {
    console.log(`[WorkerUser] Entrei no worker | Job ID: ${job.id}`);

    try {
        if (job.name === 'ProcessamentoUsuario') {
            const username = typeof job.data?.username === 'string' ? job.data.username.trim() : '';

            if (!username) {
                throw new Error('Campo username ausente ou vazio no job');
            }

            const user = await prisma.user.upsert({
                where: { nome_user: username },
                create: { nome_user: username },
                update: {},
            });
            console.log(`[SUPABASE] Usuário persistido: ${user.nome_user} (${user.id_user})`);

            console.log(` [CASCATA] Disparando próximos jobs no Redis...`);
            await challengeQueue.add('ProcessamentoDesafio', { username, id_user: user.id_user });
        }
    } catch (error) {
        console.error(' [Worker database error: ]', error);
        throw error;
    }
}, { connection });
