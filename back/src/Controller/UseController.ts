import type { Request, Response } from "express";
import { Processamento } from '../Service/UserService.js'
import { consulta, consultaDinamica } from '../Service/Consultas.js'

export const geral = async (req: Request, res: Response) => {
    try {
        const username = req.body?.username;

        if (
            typeof username !== 'string' ||
            !username.trim() ||
            username.length > 100
        ) {
            return res.status(400).json({
                erro: 'Necessita preencher o campo username'
            });
        }

        const con = await consulta(username.trim());

        if (!con) {
            await Processamento(username.trim());

            return res.status(202).json({
                con: null
            });
        }

        return res.status(200).json({
            con
        });

    } catch (error) {
        console.error('[UseController] Falha na pesquisa:', error);

        return res.status(500).json({
            erro: 'Erro ao iniciar processamento'
        });
    }
};

export const dinamica = async (req: Request, res: Response) => {
    const { username, filtros = {} } = req.body ?? {};
    if (typeof username !== 'string' || !username.trim() || username.length > 100 ||
        !filtros || typeof filtros !== 'object' || Array.isArray(filtros) ||
        ['language', 'tag', 'periodo'].some(key =>
            filtros[key] !== undefined && typeof filtros[key] !== 'string') ||
        (filtros.periodo && !/^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)-\d{4}$/.test(filtros.periodo)) ||
        (filtros.rank !== undefined && (!Number.isInteger(filtros.rank) || filtros.rank < 1 || filtros.rank > 8))) {
        return res.status(400).json({ erro: 'Parâmetros inválidos' });
    }
    try {
        const conDin = await consultaDinamica(username.trim(), filtros);
        return res.json({ conDin });
    } catch (error) {
        console.error('[UseController] Falha na consulta dinâmica:', error);
        return res.status(500).json({ erro: 'Erro na consulta dinâmica' });
    }
};
