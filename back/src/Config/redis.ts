import { Queue, type RedisOptions } from 'bullmq';

export const connection: RedisOptions = {
    host: 'localhost',
    port: 6379,
};

export const myQueue = new Queue('cwmystats', { connection });