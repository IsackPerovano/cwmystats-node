import { response } from "express";
import { myQueue } from "../Config/redis.js";
export { geral } from "../Controller/UseController.js";

const URL_BASE = 'https://www.codewars.com/api/v1/users/';

export const Processamento = async (username: string) => {
    const http = require('http');
    
    var URL_USER = URL_BASE + username + '/code-challenges/completed';
    var data_user = '';

    http.get(URL_USER, (res: Response) => {
       var importJSON = JSON.parse(URL_USER);
       data_user = importJSON;

       return data_user;
    })    

    await myQueue.add('ProcessamentoUsuario', {username})
    await myQueue.add('ProcessamentoDesafios', {data_user});
    

    // return { status: 'queued', message: 'Processamento iniciado!' };
} 