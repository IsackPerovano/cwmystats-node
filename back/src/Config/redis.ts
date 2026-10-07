import { Queue, Job } from 'bullmq';

export const myQueue = new Queue('cwmystats', {
  connection: {
    host: 'localhost',
    port: 6379,
  },
});