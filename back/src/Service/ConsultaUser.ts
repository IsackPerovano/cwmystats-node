import { prisma } from "../Config/prisma.js";

export const consulta = async (username: string) => {
    const usuario = await prisma.user.findFirst({
        where: { nome_user: username },
        select: { id_user: true },
    });

    if (!usuario) {
        throw new Error("Usuário não encontrado");
    }

    const conclusoes = await prisma.user_Completed.findMany({
        where: { user_id: usuario.id_user },
        select: {
            completedAt: true,
            language: true,
            Challanges: {
                select: {
                    rank: true,
                },
            },
        },
        orderBy: {
            completedAt: "asc",
        },
    });

    const porDia = new Map<string, number>();
    const porMes = new Map<string, number>();
    const porAno = new Map<string, number>();
    const porLinguagem = new Map<string, number>();
    const porRank = new Map<string, number>();

    function incrementar(mapa: Map<string, number>, chave: string) {
        mapa.set(chave, (mapa.get(chave) ?? 0) + 1);
    }

    for (const conclusao of conclusoes) {
        // Agrupamento em UTC.
        const data = conclusao.completedAt.toISOString();

        const dia = data.slice(0, 10); // "2025-10-23"
        const mes = data.slice(0, 7);  // "2025-10"
        const ano = data.slice(0, 4);  // "2025"

        incrementar(porDia, dia);
        incrementar(porMes, mes);
        incrementar(porAno, ano);

        incrementar(
            porLinguagem,
            conclusao.language ?? "Sem linguagem"
        );

        incrementar(
            porRank,
            String(conclusao.Challanges?.rank ?? "Sem rank")
        );
    }

    function paraLista(mapa: Map<string, number>) {
        return Array.from(mapa, ([categoria, quantidade]) => ({
            categoria,
            quantidade,
        }));
    }

    return {
        totalCompletados: conclusoes.length,
        porDia: paraLista(porDia),
        porMes: paraLista(porMes),
        porAno: paraLista(porAno),
        porLinguagem: paraLista(porLinguagem),
        porRank: paraLista(porRank),
    };
};