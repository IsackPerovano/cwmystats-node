import { Worker, Job } from "bullmq";
import { prisma } from "../Config/prisma.js";
import { randomUUID } from "node:crypto";
import { connection, userCompletedQueue } from "../Config/redis.js";

console.log(" [WorkerInit] WorkerUserCompleted rodando...");

export const WorkerUserCompleted = new Worker(userCompletedQueue.name, async (job: Job) => {
    console.log(` [WorkerUserCompleted] Job recebido ID: ${job.id}`);

    try {
        if (job.name === 'ProcessamentoDesafioUsuario') {
            const { dadoU, id_user } = job.data;

            if (!dadoU || !id_user) {
                throw new Error('dadoU ou id_user ausentes no job');
            }

            if (!Array.isArray(dadoU.data)) {
                throw new Error('Resposta de desafios concluídos inválida: data não é uma lista');
            }

            for (const item of dadoU.data) {
                const kata_id = item.id;
                const completedDate = item.completedAt ? new Date(item.completedAt) : new Date();
                const languages: string[] = item.completedLanguages || ["unknown"];

                for (const lang of languages) {
                    await prisma.user_Completed.upsert({
                        where: {
                            user_id_challange_id_language: {
                                user_id: id_user,
                                challange_id: kata_id,
                                language: lang,
                            }
                        },
                        create: {
                            id: randomUUID(),
                            challange_id: kata_id,
                            user_id: id_user,
                            language: lang,
                            completedAt: completedDate,
                        },
                        update: {
                            completedAt: completedDate,
                        },
                    });

                    console.log(` [SUPABASE SUCESSO] Registrado: User ${id_user} | Kata ${kata_id} | Lang: ${lang}`);
                }
            }
        }
    } catch (error) {
        console.error(' [WorkerUserCompleted Error]:', error);
        throw error;
    }
}, { connection });
