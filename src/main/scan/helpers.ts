import { type CategoryScores } from './categories';

function env(name: string): string | undefined {
    const v = process.env[name];
    return v && v.length > 0 ? v : undefined;
}

function clamp01(x: unknown): number {
    const n = typeof x === 'number' ? x : parseFloat(String(x));
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(1, n));
}

/** True if every requested category parsed to a finite number (i.e. the reply looked sane). */
function hasAnySignal(scores: CategoryScores): boolean {
    const values = Object.values(scores) as number[];
    return values.some((v) => Number.isFinite(v) && v > 0);
}

function sleep(ms: number): Promise<void> {
    return new Promise((r) => setTimeout(r, ms));
}
function backoff(attempt: number): number {
    return Math.min(8000, 500 * 2 ** attempt);
}
async function safeText(res: Response): Promise<string> {
    try {
        return (await res.text()).slice(0, 500);
    } catch {
        return '';
    }
}

export { env, clamp01, hasAnySignal, sleep, backoff, safeText };
