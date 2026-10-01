import { Router } from "express";
import { geral } from '../Controller/UseController.js'

export const router = Router();

router.post('/pesquisar', geral);
router.post('/retorno', )
