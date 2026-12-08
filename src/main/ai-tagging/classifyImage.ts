import path from 'node:path';

import { type CategoryDefinition, normaliseCategories } from './categories';
import {
    type ClassifyOptions,
    type ClassifyResult,
    FilledOptions,
    fillOptions,
    ScanError,
} from './types';
import { buildSchema, buildUserPrompt, SYSTEM_PROMPT } from './prompt';
import { encodeImage } from './encodeImage';
import { parseScores } from './parseScores';
import { postChat } from './http';
import { sleep, backoff, safeText } from './helpers';

/** Remembers whether this server accepts a full JSON schema for `format`. */
let schemaSupported: boolean | null = null;

function msToMin(ms: number): string {
    const minutes = Math.floor(ms / 60_000);
    return `${minutes}m`;
}

type ProcessImageArgs = {
    userPrompt: string;
    imagePath: string;
    options: FilledOptions;
    categories: CategoryDefinition[];
};
async function processImage({
    imagePath,
    userPrompt,
    options,
    categories,
}: ProcessImageArgs): Promise<ClassifyResult> {
    const {
        baseUrl,
        model,
        timeoutMs,
        retries,
        temperature,
        numCtx,
        resizeLongEdge,
        maxBytes,
        structured,
        onDebug,
    } = options;

    const { base64, bytes, resized } = await encodeImage(
        imagePath,
        resizeLongEdge,
        maxBytes,
        onDebug
    );
    onDebug(`Encoded ${path.basename(imagePath)}: ${bytes} bytes (resized=${resized})`);

    const messages = [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt, images: [base64] },
    ];
    const optionsBlock = { temperature, top_p: 0.9, num_ctx: numCtx, num_predict: -1 };

    let useSchema = structured && schemaSupported !== false;
    let lastError: ScanError | null = null;

    const body: Record<string, unknown> = {
        model,
        stream: false,
        think: false,
        messages,
        options: optionsBlock,
        keep_alive: msToMin(timeoutMs * 5),
    };

    for (let attempt = 0; attempt <= retries; attempt++) {
        if (options.signal?.aborted) {
            throw new ScanError('aborted', 'Aborted before request.', options.signal.reason);
        }

        if (useSchema) body.format = buildSchema(categories);

        let response: Response;
        try {
            response = await postChat(`${baseUrl}/api/chat`, body, timeoutMs, options.signal);
        } catch (e) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const err = e as any;
            if (err?.name === 'AbortError' || err?.code === 'ABORT_ERR') {
                const reason = options.signal?.reason ?? new Error('timeout');
                lastError =
                    reason?.message === 'timeout'
                        ? new ScanError(
                              'timeout',
                              `Ollama request timed out after ${timeoutMs}ms`,
                              err
                          )
                        : new ScanError('aborted', 'Request aborted.', err);
            } else if (err instanceof ScanError) {
                throw err;
            } else {
                lastError = new ScanError(
                    'server_unreachable',
                    `Cannot reach Ollama at ${baseUrl}: ${err?.message ?? err}`,
                    err
                );
            }
            onDebug(`Attempt ${attempt + 1} failed: ${lastError.message}`, err);
            if (attempt < retries) await sleep(backoff(attempt));
            continue;
        }

        if (!response.ok) {
            const text = await safeText(response);
            const status = response.status;

            // Older Ollama builds reject a JSON schema for `format` → downgrade and retry.
            if (useSchema && status === 400) {
                schemaSupported = false;
                useSchema = false;
                onDebug('Server rejected the JSON schema for `format`; retrying without it.');
                continue;
            }
            if (status === 404) {
                throw new ScanError(
                    'model_not_found',
                    `Model "${model}" not found on ${baseUrl}. Run: ollama pull ${model}`,
                    undefined,
                    status
                );
            }
            if ([429, 500, 502, 503, 504].includes(status) && attempt < retries) {
                lastError = new ScanError(
                    'http_error',
                    `Ollama returned HTTP ${status}: ${text}`,
                    undefined,
                    status
                );
                onDebug(lastError.message);
                await sleep(backoff(attempt));
                continue;
            }
            throw new ScanError(
                'http_error',
                `Ollama returned HTTP ${status}: ${text}`,
                undefined,
                status
            );
        }

        const payload = await response.json().catch(() => null);
        const content: string = payload?.message?.content ?? '';
        const scores = parseScores(content, categories);

        if (options.includeRaw) return { ...scores, _raw: content } as ClassifyResult;
        return scores as ClassifyResult;
    }

    throw lastError ?? new ScanError('parse_error', 'Classification failed after retries.');
}

/**
 * Score one image against a set of categories.
 *
 * @param imagePath  Absolute or relative path to the image file.
 * @param categories Category definitions. Defaults to {@link DEFAULT_CATEGORIES}.
 * @param options    Runtime options (model, baseUrl, timeout, ...).
 * @returns A map of category name → confidence in [0, 1]. Every requested category
 *          is present; unknown or unparsable entries fall back to 0.
 *
 * @throws ScanError for I/O, transport, or parse failures (see `.code`).
 */
async function classifyImage(
    imagePath: string,
    categories?: CategoryDefinition[],
    options: ClassifyOptions = {}
): Promise<ClassifyResult> {
    const defs = normaliseCategories(categories);
    const filledOptions = fillOptions(options);
    const userPrompt = buildUserPrompt(defs);

    filledOptions.baseUrl = filledOptions.baseUrl.replace(/\/+$/, '');

    return processImage({
        imagePath,
        userPrompt,
        options: filledOptions,
        categories: defs,
    });
}

export { classifyImage, processImage };
