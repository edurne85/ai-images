import {
    type ClassifyOptions,
    type ClassifyResult,
    type FilledOptions,
    type RequiredOptions,
    type ScanErrorCode,
} from '../../schema/ai-tagging/types';
import { categoryExamples } from './categories';
import { env } from './helpers';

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
