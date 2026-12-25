import { userQueue } from '../Config/redis.js';

export const Processamento = async (username: string) => {
    await userQueue.add('ProcessamentoUsuario', { username }, {
        jobId: 'user-' + Buffer.from(username).toString('base64url'),
        removeOnComplete: true,
        removeOnFail: true,
    });
};
