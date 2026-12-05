import { type CategoryDefinition, type CategoryScores } from './categories';
import { clamp01 } from './helpers';

function parseScores(text: string, categories: CategoryDefinition[]): CategoryScores {
    const scores: CategoryScores = {};
    for (const c of categories) scores[c.name] = 0;

    if (!text) return scores;

    // Fast path: look up by normalised (case/space-insensitive) key.
    const lookup = new Map<string, string>();
    for (const name of Object.keys(scores))
        lookup.set(name.toLowerCase().replace(/\s+/g, ' '), name);

    const attempt = (obj: unknown): boolean => {
        if (!obj || typeof obj !== 'object') return false;
        const rec = obj as Record<string, unknown>;
        for (const key of Object.keys(rec)) {
            const canonical = lookup.get(key.toLowerCase().replace(/\s+/g, ' '));
            if (canonical) scores[canonical] = clamp01(rec[key]);
        }
        return true;
    };

    const cleaned = text
        .trim()
        .replace(/^```(?:json)?|```$/gm, '')
        .trim();

    try {
        if (attempt(JSON.parse(cleaned))) return scores;
    } catch {
        /* fall through to structural parsing */
    }

    // Balanced-brace extraction.
    const start = cleaned.indexOf('{');
    if (start !== -1) {
        let depth = 0;
        let inString = false;
        let escaped = false;
        for (let i = start; i < cleaned.length; i++) {
            const ch = cleaned[i];
            if (escaped) {
                escaped = false;
                continue;
            }
            if (ch === '\\') {
                escaped = true;
                continue;
            }
            if (ch === '"') {
                inString = !inString;
                continue;
            }
            if (inString) continue;
            if (ch === '{') depth++;
            else if (ch === '}') {
                depth--;
                if (depth === 0) {
                    try {
                        if (attempt(JSON.parse(cleaned.slice(start, i + 1)))) return scores;
                    } catch {
                        break;
                    }
                }
            }
        }
    }

    // Last resort: regex per category.
    for (const c of categories) {
        const re = new RegExp(
            `"${c.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s*[:=]\\s*"?([0-9]*\\.?[0-9]+)\\s*%?`,
            'i'
        );
        const m = cleaned.match(re);
        if (m) {
            const v = parseFloat(m[1]);
            scores[c.name] = clamp01(v > 1 ? v / 100 : v);
        }
    }
    return scores;
}

export { parseScores };
