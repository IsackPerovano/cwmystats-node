import { Worker, Job } from "bullmq";
import { connection, myQueue } from "../Config/redis.js";

console.log(" [WorkerInit] Challlange (Fetch Detalhes) rodando...");

export const Challlange = new Worker('cwmystats', async (job: Job) => {
    console.log(` [Challlange] Job recebido ID: ${job.id}`);

    try {
        if (job.name === 'Desafios') {
            const { kata_id } = job.data;

            if (!kata_id) {
                console.log(' [Challlange] Erro: kata_id veio vazio');
                return;
            }

            const URL_CHALLANGE = `https://www.codewars.com/api/v1/code-challenges/${kata_id}`;
            const response = await fetch(URL_CHALLANGE);

            if (!response.ok) {
                console.log(` [Challlange] Falha ao buscar detalhes do kata: ${kata_id}`);
                return;
            }

            const dadoC = await response.json();

            console.log(` [CASCATA] Repassando dadoC e kata_id para o WorkerChallanges2...`);
            await myQueue.add('ProcessamentoDesafioAtulizar', { kata_id, dadoC }); 
            await myQueue.add('ProcessamentoTag', { dadoC });
            await myQueue.add('ProcessamentoDesafioTags', { kata_id, dadoC });
        }
    } catch (error) {
        console.error(' [Challlange Error]:', error);
        throw error;
    }
}, { connection });