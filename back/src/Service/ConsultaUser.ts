import { error } from "node:console";
import { prisma } from "../Config/prisma.js";

export const consulta = async (username: string) => {

    const iduser = await prisma.user.findFirst({
        where: { nome_user: username },
        select: { id_user: true },
    });

    if(!iduser){
        throw error ('Usuario veio vazio');
    }

    const user = iduser.id_user;

    const [totalCompletados, contagemTempo, contagemPorLinguagem, contagemPorRank] = await Promise.all([
        // Query 1: Total geral de Katas
        prisma.user_Completed.count({
            where: { user_id: user },
        }),

        // Query 2: Lista de datas para gráficos de linha/linha do tempo
        prisma.user_Completed.findMany({
            where: { user_id: user },
            select: {
                completedAt: true,
                language: true,
            },
            orderBy: {
                completedAt: "asc",
            },
        }),

        // Query 3: lista dados do rank
        prisma.user_Completed.findMany({
            where: { user_id: user },
            select: {
                Challanges:{
                    select:{
                        rank: true,
                    }
                }
            }
        }),

        // Query 4: Agrupamento por Linguagem
        prisma.user_Completed.groupBy({
            by: ["language"],
            where: { user_id: user },
            _count: { _all: true },
        }),

        // Query 5: Agrupamento por Rank/Kyu
        prisma.user_Completed.groupBy({
            by: ["challange_id"],
            where: { user_id: user },
            _count: { _all: true },
        }),
    ]);
}