import { Router, type RequestHandler } from 'express';
import { geral, dinamica } from '../Controller/UseController.js';
import { prefix, redis } from '../Config/redis.js';

export const router = Router();

function limite(max: number): RequestHandler {
    return async (req, res, next) => {
        try {
            const key = `${prefix}:limit:${req.path}:${req.ip}`;
            const hits = await redis.eval(`
                local count = redis.call('INCR', KEYS[1])
                if count == 1 then redis.call('EXPIRE', KEYS[1], 60) end
                return count
            `, 1, key);
            if (Number(hits) > max) {
                res.set('Retry-After', '60').status(429).json({ erro: 'Muitas requisições' });
                return;
            }
            next();
        } catch {
            res.status(503).json({ erro: 'Fila indisponível' });
        }
    };
}

router.post('/pesquisar', limite(10), geral);
router.post('/pesquisar/dinamica', limite(60), dinamica);
