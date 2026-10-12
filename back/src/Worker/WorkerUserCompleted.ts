import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js"
import { randomUUID } from "node:crypto";
import { myQueue } from "../Config/redis.js";
import { connection } from "../Config/redis.js";

export const WorkerUserCompleted = new Worker('cwmystats', async (job:Job) => {
    console.log(`\n--------------------------------------------------`);
    console.log('[Worker]Teste para averiguar recebimento', job.data);

    try{
        if(job.name === 'ProcessamentoDesafioUsuario'){    
            const { dadoU, id_user } = job.data

            if(!dadoU || !id_user){
              return console.log('Erro, dado ou user estão vazios');
            }


            for(const lang of dadoU.completedLanguages){
                
                let number = randomUUID(); 
                const tags = await prisma.user_Completed.upsert({
                    where: {
                        user_id_challange_id_language: {
                            user_id: id_user,
                            challange_id: dadoU.id,
                            language: lang,
                        }
                    },
                    create: {
                        id: number,
                        challange_id: dadoU.id,
                        user_id: id_user,
                        language: lang,
                        completedAt: dadoU.completedAt
                    },
                    update: {
                    completedAt: dadoU.completedAt
                    },
                })
            
               return console.log(`[Worker Success] Registrado: User ${id_user} | Kata ${dadoU.id} | Language: ${lang}`);
            }
        }

    }catch(error){
        console.error('[Worker database error: ]', error)
    }
}, { connection })