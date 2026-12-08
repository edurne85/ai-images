interface CategoryDefinition {
    /** Display/key name for the category. */
    name: string;
    /** What counts as this category. Free text, injected into the prompt. */
    description: string;
    /** Key elements to check for when assessing an image for this category. */
    evidence: string;
}

type CategoryEntry = Omit<CategoryDefinition, 'name'>;

/** One confidence score per category name. */
type CategoryScores = Record<string, number>;

interface ClassifyOptions {
    /** Ollama base URL. Default: OLLAMA_HOST env or http://127.0.0.1:11434 */
    baseUrl?: string;
    /** Model name. Default: SCAN_MODEL env or 'qwen2.5vl' */
    model?: string;
    /** Categories to evaluate. Default: DEFAULT_CATEGORIES */
    categories?: CategoryDefinition[];
    /** Hard timeout per request, ms. Default: 120_000 */
    timeoutMs?: number;
    /** Retries on transient failures (429/5xx/network). Default: 2 */
    retries?: number;
    /** Sampling temperature. Default: 0 */
    temperature?: number;
    /** Context window. Default: 4096 */
    numCtx?: number;
    /** Downscale the longest edge to this many px before sending. 0 = send original. Default: 1280 */
    resizeLongEdge?: number;
    /** Reject images larger than this many bytes when resizing is off. Default: 25 MiB */
    maxBytes?: number;
    /** External cancellation signal. */
    signal?: AbortSignal;
    /** Ask Ollama for constrained/structured output. Default: true (falls back automatically). */
    structured?: boolean;
    /** Return the model's raw text alongside the scores. */
    includeRaw?: boolean;
    /** Debug hook. Default: silent. */
    onDebug?: (msg: string, err?: unknown) => void;
}

type RequiredOptions = Required<Omit<ClassifyOptions, 'signal'>>;
type FilledOptions = ClassifyOptions & RequiredOptions;

type ClassifyResult = CategoryScores & {
    /** Present only when includeRaw is set. */
    _raw?: string;
};

type ScanErrorCode =
    | 'image_not_found'
    | 'image_too_large'
    | 'invalid_categories'
    | 'server_unreachable'
    | 'model_not_found'
    | 'timeout'
    | 'aborted'
    | 'http_error'
    | 'parse_error';

type ScanErrorBase = Error & {
    readonly code: ScanErrorCode;
};

export {
    type CategoryDefinition,
    type CategoryEntry,
    type CategoryScores,
    type ClassifyOptions,
    type RequiredOptions,
    type FilledOptions,
    type ClassifyResult,
    type ScanErrorCode,
    type ScanErrorBase,
};
