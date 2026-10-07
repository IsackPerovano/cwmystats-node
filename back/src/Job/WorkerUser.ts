import { Worker, Job} from "bullmq";
import { randomUUID } from "node:crypto";
import {  prisma } from "../Config/prisma.js";
import { myQueue } from "../Config/redis.js";

const worker = new Worker('cwmystats', async (job:  Job) =>{
    const { username } = job.data;
    if(job.name === 'ProcessamentoUsuario'){
        let id_user = randomUUID();
        const user = await prisma.user.create({
            data:{
                id_user: id_user,
                nome_user: username,
            }
        })
        await myQueue.add('ProcessamentoDesafioUsuario', {id_user});
        await myQueue.add('ProcessamentoDesafio', {username});
}})