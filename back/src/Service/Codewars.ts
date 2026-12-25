import { setTimeout as sleep } from 'node:timers/promises';

export type Kata = { id: string; name: string; completedAt: string; completedLanguages: string[] };
export type Details = { id: string; tags: string[]; rank: { id: number } | null; category: string | null };

// Uma chamada por vez na cascata, inclusive entre páginas.
let nextRequest = 0;
export async function codewars<T>(path: string): Promise<T> {
    for (let attempt = 0; ; attempt++) {
        if (nextRequest > Date.now()) await sleep(nextRequest - Date.now());
        nextRequest = Date.now() + 500;
        const res = await fetch('https://www.codewars.com/api/v1/' + path, {
            signal: AbortSignal.timeout(15_000),
        });
        if (res.ok) return await res.json() as T;
        await res.body?.cancel();
        const retry = res.headers.get('retry-after');
        const delay = retry && !isNaN(Number(retry)) ? Number(retry) * 1000
            : Date.parse(retry || '') - Date.now();
        if (res.status === 429 || res.status >= 500) {
            nextRequest = Date.now() + Math.max(2000 * 2 ** attempt, delay || 0);
            if (attempt < 2 && nextRequest - Date.now() <= 60_000) continue;
        }
        throw new Error(`Codewars HTTP ${res.status}`);
    }
}

export async function pagina(username: string, page: number) {
    const result = await codewars<{ totalPages: number; totalItems: number; data: Kata[] }>(
        `users/${encodeURIComponent(username)}/code-challenges/completed?page=${page}`,
    );
    const { totalItems, totalPages, data } = result;
    if (!Number.isSafeInteger(totalPages) || totalPages < 0 ||
        !Number.isSafeInteger(totalItems) || totalItems < 0 ||
        !Array.isArray(data) || (totalItems > 0 && (!data.length || page >= totalPages)) ||
        (totalItems === 0 && (data.length || totalPages > 1)) ||
        data.some(k => !k.id || !k.name || !k.completedAt || !Number.isFinite(Date.parse(k.completedAt)) ||
            !Array.isArray(k.completedLanguages) || !k.completedLanguages.length ||
            k.completedLanguages.some(l => typeof l !== 'string' || !l.trim()))) {
        throw new Error('Página de desafios incompleta');
    }
    return result;
}
