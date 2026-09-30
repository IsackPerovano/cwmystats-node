import { Worker, Job} from "bullmq";
import { randomUUID } from "node:crypto";
import {  prisma } from "../Config/prisma.js";

const worker = new Worker('cwmystats', async (job:  Job)=>{
    if(job.name === 'ProcessamentoUsuario'){
        const { username } = job.data;
      
        let number = randomUUID();

        const user = await prisma.user.create({
            data:{
                id_user: number,
                nome_user: username,
            }
        })

        return user;
    }
})
