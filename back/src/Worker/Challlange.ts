import { Worker, Job } from "bullmq";
import { connection, myQueue } from "../Config/redis.js";

export const Challlange = new Worker('cwmystats', async(job: Job) => {
    const { kata_id } = job.data;

    if(job.name === 'Desafios'){
        
    const URL_CHALLANGE = `https://www.codewars.com/api/v1/code-challenges/${kata_id}`
    const response = await fetch(URL_CHALLANGE);
    const dadoC = await response.json();

    await myQueue.add('ProcessamentoTag', { dadoC });
    await myQueue.add('ProcessamentoDesafioTags', { kata_id });
    await myQueue.add('ProcessamentoDesafioUsuario', { dadoC });
    await myQueue.add('ProcessamentoDesafio', { dadoC });

}}, { connection } )