import { Worker, Job} from "bullmq";
import { randomUUID } from "node:crypto";
import {  prisma } from "../Config/prisma.js";

const worker = new Worker('cwmystats', async (job:  Job) =>{
    const { username } = job.data;
    if(job.name === 'ProcessamentoUsuario'){
        let number = randomUUID();
        const user = await prisma.user.create({
            data:{
                id_user: number,
                nome_user: username,
            }
        })
    }

    const URL_USER = `https://www.codewars.com/api/v1/users/${username}/code-challenges/completed`;
    const response = await fetch(URL_USER);
    const data = await response.json(); 

    return { data };
})
