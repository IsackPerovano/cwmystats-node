import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js";
import { challengeUpdateQueue, connection } from "../Config/redis.js";

console.log(" [WorkerInit] WorkerChallanges2 (Update) rodando...");

export const WorkerChallanges2 = new Worker(challengeUpdateQueue.name, async (job: Job) => {
    console.log(` [WorkerChallanges2] Job recebido ID: ${job.id}`);

    try {
        if (job.name === 'ProcessamentoDesafioAtulizar') {
            const { kata_id, dadoC } = job.data;

            if (!kata_id || !dadoC) {
                console.log(' [WorkerChallanges2] Erro: kata_id ou dadoC vieram vazios');
                return;
            }

            const rankValue = dadoC.rank?.id ? Math.abs(dadoC.rank.id) : null;
            const categoryValue = dadoC.category || null;

            await prisma.challanges.update({
                where: {
                    id_challange: kata_id,
                },
                data: {
                    category: categoryValue,
                    rank: rankValue,
                },
            });

            console.log(` [SUPABASE SUCESSO] Kata ${kata_id} atualizado: Categoria: ${categoryValue} | Rank: ${rankValue}`);
        }
    } catch (error) {
        console.error('[WorkerChallanges2 Error]:', error);
        throw error;
    }
}, { connection });
