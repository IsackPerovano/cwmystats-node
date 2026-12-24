import express from 'express';
import cors from 'cors';
import {router} from './Router/router.js';

import {Challlange} from './Worker/Challlange.js'
import {WorkerChallanges} from './Worker/WorkerChallanges.js'
import {WorkerChallanges2} from './Worker/WorkerChallanges2.js'
import {WorkerTag} from './Worker/WorkerTag.js'
import {WorkerTagChallanges} from './Worker/WorkerTagChallanges.js'
import {WorkerUser} from './Worker/WorkerUser.js'
import {WorkerUserCompleted} from './Worker/WorkerUserCompleted.js'

import { startWorkers } from './Config/redis.js';

const app = express();
if (process.env.RENDER === 'true') app.set('trust proxy', 1);

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}))
app.use(express.json({ limit: '4kb' }));
app.use(router);

const port = Number(process.env.PORT || 3000);
await startWorkers();
app.listen(port, '0.0.0.0', ()=> {

    const activeWorkers = [
        WorkerUser.name,
        WorkerUserCompleted.name,
        WorkerChallanges.name,
        WorkerChallanges2.name,
        WorkerTag.name,
        WorkerTagChallanges.name,
        Challlange.name
    ];

    console.log(`👷 Workers inicializados e escutando o Redis: ${activeWorkers.join(', ')}`);
    console.log(`Serve is running on port ${port}`);
})

