import { type CategoryDefinition } from './categories';

const SCORING_SCALE = `
Scoring scale (use the whole range):
  0.00-0.00  absolutely no evidence of any kind
  0.01-0.15  no substantial evidence, minor inconsistent hints at most
  0.16-0.30  some vague and limited evidence: possible but unlikely
  0.31-0.55  ambiguous: some evidence, but not conclusive
  0.56-0.84  likely: substantial evidence, still some room for error
  0.85-0.95  very likely: solid and substantial evidence, with little room for error
  0.96-1.00  extreme confidence, reliable enough to make mission-critical decisions`.trim();

function buildUserPrompt(categories: CategoryDefinition[]): string {
    const list = categories
        .map((c, i) => {
            const desc = c.description?.trim();
            const evidence = c.evidence ? ` Evidence: ${c.evidence.trim()}` : '';
            return `${i + 1}. "${c.name}"${desc ? ` — ${desc}${evidence}` : ''}`;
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
