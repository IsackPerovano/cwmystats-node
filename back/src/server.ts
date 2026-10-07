import express, { Router } from 'express'; 
import cors from 'cors';
import {router} from './Router/router.js';

const app = express();

app.use(cors({
    origin:['http://localhost:5173']
}))
app.use(express.json());
app.use(router);
app.listen(3000, ()=> {
    console.log(`Serve is running on port 3000`);
})

