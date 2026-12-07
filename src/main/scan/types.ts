import { categoryExamples, type CategoryDefinition, type CategoryScores } from './categories';
import { env } from './helpers';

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

const defaultOptions: RequiredOptions = {
    baseUrl: env('OLLAMA_URL') || 'http://localhost:11434',
    model: env('SCAN_MODEL') || 'qwen3-vl:8b',
    categories: categoryExamples,
    timeoutMs: 120_000, // 2 minutes
    retries: 2,
    temperature: 0,
    numCtx: 4096,
    resizeLongEdge: 1280,
    maxBytes: 25 * 1024 * 1024, // 25 MiB
    structured: true,
    includeRaw: false,
    onDebug: () => undefined,
};

function fillOptions(options: ClassifyOptions): RequiredOptions {
    return { ...defaultOptions, ...options };
}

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

class ScanError extends Error {
    readonly code: ScanErrorCode;
    readonly cause?: unknown;
    readonly status?: number;

    constructor(code: ScanErrorCode, message: string, cause?: unknown, status?: number) {
        super(message);
        this.name = 'ScanError';
        this.code = code;
        this.cause = cause;
        this.status = status;
    }
}

export {
    type ClassifyOptions,
    type FilledOptions,
    defaultOptions,
    fillOptions,
    type ClassifyResult,
    type ScanErrorCode,
    ScanError,
};
