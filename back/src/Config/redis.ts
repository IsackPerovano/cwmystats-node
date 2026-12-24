import 'dotenv/config';
import { Queue, QueueEvents, Worker, type Job } from 'bullmq';
import { Redis } from 'ioredis';

const url = process.env.REDIS_URL || `redis://${process.env.REDIS_HOST || '127.0.0.1'}:${process.env.REDIS_PORT || 6379}`;
export const prefix = process.env.QUEUE_PREFIX || 'cwmystats-v2';
export const redis = new Redis(url, { maxRetriesPerRequest: 1 });
const connection = new Redis(url, { maxRetriesPerRequest: null });
const logError = (error: Error) => console.error('[Redis]', error.message);
redis.on('error', logError);
connection.on('error', logError);
const queues: Queue[] = [];
const events = new Map<string, QueueEvents>();
const workers: Worker[] = [];

function queue(name: string) {
    const q = new Queue(name, {
        prefix, connection: redis,
        streams: { events: { maxLen: 200 } },
        defaultJobOptions: {
            attempts: 3,
            backoff: { type: 'exponential', delay: 3000 },
            removeOnComplete: { age: 600, count: 5 },
            removeOnFail: { age: 3600, count: 10 },
        },
    });
    q.on('error', logError);
    queues.push(q);
    return q;
}

export const userQueue = queue('cwmystats-users');
export const challengeQueue = queue('cwmystats-challenges');
export const kataDetailsQueue = queue('cwmystats-kata-details');
export const challengeUpdateQueue = queue('cwmystats-challenge-updates');
export const tagQueue = queue('cwmystats-tags');
export const challengeTagQueue = queue('cwmystats-challenge-tags');
export const userCompletedQueue = queue('cwmystats-user-completed');

export function worker(q: Queue, processJob: (job: Job) => Promise<unknown>) {
    const w = new Worker(q.name, processJob, {
        connection, prefix, concurrency: 1, maxStalledCount: 2, autorun: false,
    });
    w.on('error', logError);
    w.on('failed', (job, error) => console.error(q.name, job?.id, error.message));
    workers.push(w);
    return w;
}

export async function startWorkers() {
    await userQueue.setGlobalConcurrency(1);
    await kataDetailsQueue.setGlobalConcurrency(1);
    for (const w of workers) void w.run().catch(logError);
}

// A confirmação do último elo é necessária antes de avançar a página.
// Só o coordenador repete a cascata, evitando multiplicar tentativas por etapa.
export async function etapa(q: Queue, name: string, data: object) {
    let listener = events.get(q.name);
    if (!listener) {
        listener = new QueueEvents(q.name, { prefix, connection: { url } });
        listener.on('error', logError);
        events.set(q.name, listener);
    }
    await listener.waitUntilReady();
    const job = await q.add(name, data, { attempts: 1 });
    return job.waitUntilFinished(listener, 15 * 60_000);
}

export async function closeQueues() {
    for (const w of workers) await w.close(true);
    for (const listener of events.values()) await listener.close();
    for (const q of queues) await q.close();
    connection.disconnect();
    redis.disconnect();
}
