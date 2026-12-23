import { Prisma } from "@prisma/client";
import { prisma } from "../Config/prisma.js";

type Filtros = {
    periodo?: string;
    language?: string;
    rank?: number;
    tag?: string;
};


export const consulta = async (username: string) => {

    const usuario = await prisma.user.findFirst({
        where: { nome_user: username },
        select: { id_user: true },
    });

    if (!usuario) {
        throw new Error("Usuário não encontrado");
    }

    // Combinações Unidimensionais (Simples)

    // Contagem + tempo
    const Cont_Tempo = await prisma.$queryRaw`
        select 
            to_char(date_trunc('month', "completedAt"), 'MON-YYYY') as periodo,
            count(*)::int as count
        from "User_Completed"
        where user_id = ${usuario.id_user}
        group by date_trunc('month', "completedAt")
        order by date_trunc('month', "completedAt") asc
    `;

    // Contagem + linguagem
    const Cont_Linguagem = await prisma.user_Completed.groupBy({
        by: ['language'],
        where: { user_id: usuario.id_user },
        _count: {
            _all: true
        }
    });

    // Contagem + rank
    const cont_Rank = await prisma.$queryRaw`
        select 
            c.rank,
            count(*)::int as count
        from "Challanges" c
        inner join "User_Completed" uc
            on c.id_challange = uc.challange_id
        where uc.user_id = ${usuario.id_user}
        group by c.rank
        order by c.rank asc
    `;

    // Contagem + dia
    const Cont_Dia = await prisma.$queryRaw`
        select 
            to_char(date_trunc('day', "completedAt"), 'DD-MON-YYYY') as periodo,
            count(*)::int as count
        from "User_Completed"
        where user_id = ${usuario.id_user}
        group by date_trunc('day', "completedAt")
        order by date_trunc('day', "completedAt") asc
    `;

    // Combinações Bidimensionais (Intermediárias)

    // Contagem + linguagem + tempo
    const Cont_Ling_Tempo = await prisma.$queryRaw`
        select 
            to_char(date_trunc('month', "completedAt"), 'MON-YYYY') as periodo,
            language,
            count(*)::int as count
        from "User_Completed"
        where user_id = ${usuario.id_user}
        group by date_trunc('month', "completedAt"), language
        order by date_trunc('month', "completedAt") asc
    `;

    // Linguagem + rank
    const Ling_Rank = await prisma.$queryRaw`
        select
            c.rank,
            uc.language,
            count(*)::int as count
        from "Challanges" c
        inner join "User_Completed" uc
            on c.id_challange = uc.challange_id
        where uc.user_id = ${usuario.id_user}
        group by uc.language, c.rank
        order by uc.language asc, c.rank desc
    `;

    // Contagem + tags
    const Cont_Tags = await prisma.$queryRaw`
        select
            t.tag_name,
            count(*)::int as count
        from "Tags" t
        inner join "Challanges_Tags" ct
            on ct.tags_id = t.id
        inner join "User_Completed" uc
            on uc.challange_id = ct.challange_id
        where uc.user_id = ${usuario.id_user}
        group by t.tag_name
        order by t.tag_name asc
    `;

    // Combinações Tridimensionais e Quadruplas (Avançadas)

    // Contagem + tag + tempo
    const Cont_Tags_Tempo = await prisma.$queryRaw`
        select
            to_char(date_trunc('month', uc."completedAt"), 'MON-YYYY') as periodo,
            t.tag_name,
            count(*)::int as count
        from "Tags" t
        inner join "Challanges_Tags" ct
            on ct.tags_id = t.id
        inner join "User_Completed" uc
            on uc.challange_id = ct.challange_id
        where uc.user_id = ${usuario.id_user}
        group by date_trunc('month', uc."completedAt"), t.tag_name
        order by date_trunc('month', uc."completedAt") asc, t.tag_name
    `;

    // Tag + linguagem + rank
    const Tag_Ling_Rank = await prisma.$queryRaw`
        select
            uc.language,
            t.tag_name,
            c.rank,
            count(*)::int as count
        from "User_Completed" uc
        inner join "Challanges" c
            on uc.challange_id = c.id_challange
        inner join "Challanges_Tags" ct
            on c.id_challange = ct.challange_id
        inner join "Tags" t
            on ct.tags_id = t.id
        where uc.user_id = ${usuario.id_user}
        group by uc.language, c.rank, t.tag_name
        order by uc.language asc, c.rank asc, t.tag_name asc
    `;


    return {
        Cont_Tempo,
        Cont_Linguagem,
        cont_Rank,
        Cont_Dia,
        Cont_Ling_Tempo,
        Ling_Rank,
        Cont_Tags,
        Cont_Tags_Tempo,
        Tag_Ling_Rank
    };

}

    export const consultaDinamica = async (
        username: string,
        filtros: Filtros = {}
    )   => {

    const usuario = await prisma.user.findFirst({
        where: { nome_user: username },
        select: { id_user: true }
    });

    if (!usuario) {
        throw new Error("Usuário não encontrado");
    }

    // Condições opcionais

    const condPeriodo = filtros.periodo
        ? Prisma.sql`AND to_char(date_trunc('month', uc."completedAt"), 'MON-YYYY') = ${filtros.periodo}`
        : Prisma.empty;

    const condLinguagem = filtros.language
        ? Prisma.sql`AND uc.language = ${filtros.language}`
        : Prisma.empty;

    const condRank = filtros.rank !== undefined
        ? Prisma.sql`AND c.rank = ${filtros.rank}`
        : Prisma.empty;

    const condTag = filtros.tag
        ? Prisma.sql`AND t.tag_name = ${filtros.tag}`
        : Prisma.empty;

    // Contagem + tempo + linguagem + rank + tag

    const Tempo_Ling_Rank_Tag = await prisma.$queryRaw`
        select
            to_char(date_trunc('month', uc."completedAt"), 'MON-YYYY') as periodo,
            uc.language,
            t.tag_name,
            c.rank,
            count(*)::int as count

        from "User_Completed" uc

        inner join "Challanges" c
            on uc.challange_id = c.id_challange

        inner join "Challanges_Tags" ct
            on c.id_challange = ct.challange_id

        inner join "Tags" t
            on ct.tags_id = t.id

        where uc.user_id = ${usuario.id_user}
            ${condPeriodo}
            ${condLinguagem}
            ${condRank}
            ${condTag}

        group by
            date_trunc('month', uc."completedAt"),
            uc.language,
            c.rank,
            t.tag_name

        order by
            date_trunc('month', uc."completedAt") asc,
            uc.language asc,
            c.rank asc,
            t.tag_name asc
    `;

    return Tempo_Ling_Rank_Tag;
}