// import { Worker, Job } from "bullmq";
// import { myQueue }  from '../Config/redis.js';

// interface KataJobData {
//     kataId: string,
//     userId: string,
// }

// const worker = new Worker<KataJobData>('cwmystats', async(job: Job)  => {
//     const {kataId, userId} = job.data
// })