import { Prisma } from "@prisma/client";
import { prisma } from "../Config/prisma.js";

type Filtros = {
    periodo?: string;
    language?: string;
    rank?: number;
    tag?: string;
};


export const consulta = (username: string) => prisma.$transaction(
    tx => estatisticas(username, tx),
    { 
        isolationLevel: 'RepeatableRead', 
        maxWait: 5000,
        timeout: 20000 
    },
);

async function estatisticas(username: string, prisma: Prisma.TransactionClient) {

    const [usuario] = await prisma.$queryRaw<{ id_user: string }[]>`
        SELECT id_user FROM "User"
        WHERE nome_user = ${username} AND expires_at > now() AND import_id IS NULL
    `;

    if (!usuario) {
        return null;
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
    const Cont_Rank = await prisma.$queryRaw`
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
        Cont_Rank,
        Cont_Dia,
        Cont_Ling_Tempo,
        Ling_Rank,
        Cont_Tags,
        Cont_Tags_Tempo,
        Tag_Ling_Rank
    };

}

export const consultaDinamica = async (username: string, filtros: Filtros = {}) => {
    const { periodo, language, rank, tag } = filtros;
    const condPeriodo = periodo
        ? Prisma.sql`AND to_char(uc."completedAt", 'MON-YYYY') = ${periodo}`
        : Prisma.empty;
    const condLinguagem = language ? Prisma.sql`AND uc.language = ${language}` : Prisma.empty;
    const condRank = rank !== undefined ? Prisma.sql`AND c.rank = ${rank}` : Prisma.empty;
    const condTag = tag ? Prisma.sql`AND t.tag_name = ${tag}` : Prisma.empty;

    // Cada kata pode ter várias linguagens e tags. Selecione antes de agregar.
    const [resultado] = await prisma.$queryRaw<unknown[]>`
        WITH filtrados AS (
            SELECT uc.challange_id, c.rank, min(uc."completedAt") AS data
            FROM "User_Completed" uc
            JOIN "User" u ON u.id_user = uc.user_id
            JOIN "Challanges" c ON c.id_challange = uc.challange_id
            WHERE u.nome_user = ${username} AND u.expires_at > now() AND u.import_id IS NULL
                ${condPeriodo} ${condLinguagem} ${condRank}
                ${tag ? Prisma.sql`AND EXISTS (
                    SELECT 1 FROM "Challanges_Tags" ct
                    JOIN "Tags" t ON t.id = ct.tags_id
                    WHERE ct.challange_id = uc.challange_id ${condTag}
                )` : Prisma.empty}
            GROUP BY uc.challange_id, c.rank
        ), meses AS (
            SELECT date_trunc('month', data) AS mes, count(*) AS count
            FROM filtrados GROUP BY 1
        ), ranks AS (
            SELECT rank, count(*) AS count FROM filtrados
            WHERE rank BETWEEN 1 AND 8 GROUP BY rank
        ), tags AS (
            SELECT t.tag_name, count(DISTINCT f.challange_id) AS count
            FROM filtrados f
            JOIN "Challanges_Tags" ct ON ct.challange_id = f.challange_id
            JOIN "Tags" t ON t.id = ct.tags_id
            WHERE true ${condTag}
            GROUP BY t.tag_name ORDER BY count DESC, t.tag_name LIMIT 6
        )
        SELECT count(*)::int AS total,
            avg(rank) FILTER (WHERE rank BETWEEN 1 AND 8)::float8 AS "averageRank",
            COALESCE((SELECT json_agg(json_build_object('periodo', to_char(mes, 'MON-YYYY'),
                'count', count) ORDER BY mes) FROM meses), '[]') AS "Cont_Tempo",
            COALESCE((SELECT json_agg(ranks) FROM ranks), '[]') AS "Cont_Rank",
            COALESCE((SELECT json_agg(tags ORDER BY count DESC, tag_name) FROM tags), '[]') AS "Cont_Tags"
        FROM filtrados
    `;
    return resultado;
};
