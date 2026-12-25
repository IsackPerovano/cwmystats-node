import { challengeUpdateQueue, etapa, kataDetailsQueue, worker } from '../Config/redis.js';
import { codewars, type Details } from '../Service/Codewars.js';

export const Challlange = worker(kataDetailsQueue, async job => {
    const details: Details[] = [];
    for (const id of job.data.ids) {
        const kata = await codewars<Details>('code-challenges/' + encodeURIComponent(id));
        if (kata.id !== id || !Array.isArray(kata.tags) ||
            kata.tags.some(tag => typeof tag !== 'string' || !tag.trim()) ||
            (kata.rank !== null && !Number.isInteger(kata.rank?.id))) {
            throw new Error('Detalhes de kata incompletos');
        }
        details.push({
            id, tags: kata.tags.map(tag => tag.trim()), category: kata.category,
            rank: kata.rank ? { id: Math.abs(kata.rank.id) } : null,
        });
    }
    await etapa(challengeUpdateQueue, 'ProcessamentoDesafioAtulizar', { details });
});
