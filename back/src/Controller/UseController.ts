import type { Request, Response } from "express";
import { Processamento } from '../Service/UserService.js'

export const geral = async (req: Request, res: Response) => {
      try{
        const {username} = req.body;     

        if(!username){
            return res.json('Necessita preencher o campo');
        } 

        const resultado = await Processamento(username);

        return res.status(202).json({
          status: 'processing',
          message: 'analise do perfil iniciada com sucesso',
          username: username,
        });

      }catch(error){
        return res.status(500).json({erro: 'Erro ao processsar'});
      }
      
    }