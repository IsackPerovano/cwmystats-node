import { Router } from "express";
import { geral, dinamica } from '../Controller/UseController.js'

export const router = Router();

router.post('/pesquisar', geral);

router.post('/pesquisar/dinamica', dinamica);
