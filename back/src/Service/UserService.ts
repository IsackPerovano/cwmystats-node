import { response } from "express";
import { myQueue } from "../Config/redis.js";
export { geral } from "../Controller/UseController.js";

export const Processamento = async (username: string) => {
    await myQueue.add('ProcessamentoUsuario', {username})

    return { status: 'queued', message: 'Processamento iniciado!' };
} 