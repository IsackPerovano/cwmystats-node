import { Queue, type RedisOptions } from 'bullmq';

export const connection: RedisOptions = {
    host: 'localhost',
    port: 6379,
};


export const userQueue = new Queue('cwmystats-users', { connection });
export const challengeQueue = new Queue('cwmystats-challenges', { connection });
export const kataDetailsQueue = new Queue('cwmystats-kata-details', { connection });
export const challengeUpdateQueue = new Queue('cwmystats-challenge-updates', { connection });
export const tagQueue = new Queue('cwmystats-tags', { connection });
export const challengeTagQueue = new Queue('cwmystats-challenge-tags', { connection });
export const userCompletedQueue = new Queue('cwmystats-user-completed', { connection });
