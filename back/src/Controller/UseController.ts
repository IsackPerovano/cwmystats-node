import type { Request, Response } from "express";
import { Processamento } from '../Service/UserService.js'
import { consulta } from "../Service/ConsultaUser.js";

export const geral = async (req: Request, res: Response) => {
      try{
        const {username} = req.body;

        if(typeof username !== 'string' || !username.trim()){
            return res.status(400).json({ erro: 'Necessita preencher o campo username' });
        }


        const con = await consulta(username);
        const resultado = await Processamento(username);


        return res.status(202).json({
          status: 'processing',
          message: 'analise do perfil iniciada com sucesso',
          username: username,
        });

      }catch(error){
        console.error('[UseController] Falha ao enfileirar processamento:', error);
        return res.status(500).json({erro: 'Erro ao iniciar processamento'});
      }

    }