import { type CategoryDefinition } from './categories';

const SCORING_SCALE = `
Scoring scale (use the whole range):
  0.00-0.15  no evidence
  0.16-0.50  possible / ambiguous
  0.51-0.79  likely
  0.80-1.00  clear and unmistakable`.trim();

function buildUserPrompt(categories: CategoryDefinition[]): string {
    const list = categories
        .map((c, i) => {
            const desc = c.description?.trim();
            return `${i + 1}. "${c.name}"${desc ? ` — ${desc}` : ''}`;
        })
        .join('\n');

    const shape = categories.map((c) => `"${c.name}": 0.0`).join(', ');

    return `Classify this image against the categories below.

The categories are NON-EXCLUSIVE and are scored INDEPENDENTLY. An image can be high in several at once, or low in all of them. Score each category only on its own visible evidence — never let a strong
score in one category bleed into another.

Categories:
${list}

${SCORING_SCALE}

Rules:
- Score only what is actually visible. Do not infer props that are out of frame.
- If the file is corrupt, blank, unreadable, or not a photograph, give every score 0.00 and say so in "notes".
- Respond with ONE JSON object and nothing else — no markdown fences, no preamble, no commentary. Shape:
{${shape}, "notes": "up to 10 words"}`;
}

const SYSTEM_PROMPT =
    'You are a meticulous photo librarian. You score a single photograph against the requested ' +
    'theme categories and reply with strict JSON only.';

function buildSchema(categories: CategoryDefinition[]): Record<string, unknown> {
    const properties: Record<string, unknown> = {};
    for (const c of categories) properties[c.name] = { type: 'number' };
    properties.notes = { type: 'string' };
    return {
        type: 'object',
        properties,
        required: [...categories.map((c) => c.name), 'notes'],
        additionalProperties: false,
    };
}

export { SCORING_SCALE, buildUserPrompt, SYSTEM_PROMPT, buildSchema };
