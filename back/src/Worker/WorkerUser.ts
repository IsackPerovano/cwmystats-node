import { Worker, Job} from "bullmq";
import { randomUUID } from "node:crypto";
import {  prisma } from "../Config/prisma.js";
import { myQueue } from "../Config/redis.js";
import { connection } from "../Config/redis.js";

console.log("[Worker] Arquivo do Worker foi carregado e inicializado no Node.js!");

export const WorkerUser = new Worker('cwmystats', async (job:  Job) =>{
    try{
        const { username } = job.data;
        if(job.name === 'ProcessamentoUsuario'){

         if(!username){
            console.log('Erro, username vazio');
         }   
            let id_user = randomUUID();
            const user = await prisma.user.create({
                data:{
                    id_user: id_user,
                    nome_user: username,
                }
            })
            await myQueue.add('ProcessamentoDesafioUsuario', {id_user});
            await myQueue.add('ProcessamentoDesafio', {username});
        }

    }catch(error){
        console.error('[Worker database error: ]', error);
}}, { connection })