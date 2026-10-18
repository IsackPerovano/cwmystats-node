import { userQueue } from "../Config/redis.js";
export { geral } from "../Controller/UseController.js";

export const Processamento = async (username: string) => {
    await userQueue.add('ProcessamentoUsuario', { username: username.trim() })

    return { status: 'queued', message: 'Processamento iniciado!' };
}
