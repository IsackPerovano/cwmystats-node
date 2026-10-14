import express, { Router } from 'express'; 
import cors from 'cors';
import {router} from './Router/router.js';

import {Challlange} from './Worker/Challlange.js'
import {WorkerChallanges} from './Worker/WorkerChallanges.js'
import {WorkerChallanges2} from './Worker/WorkerChallanges2.js'
import {WorkerTag} from './Worker/WorkerTag.js'
import {WorkerTagChallanges} from './Worker/WorkerTagChallanges.js'
import {WorkerUser} from './Worker/WorkerUser.js'
import {WorkerUserCompleted} from './Worker/WorkerUserCompleted.js'

const app = express();

app.use(cors({
    origin:['http://localhost:5173']
}))
app.use(express.json());
app.use(router);

app.listen(3000, ()=> {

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
    console.log(`Serve is running on port 3000`);
})

