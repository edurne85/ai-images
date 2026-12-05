function combineSignals(external?: AbortSignal, internal?: AbortSignal): AbortSignal | undefined {
    if (!external) return internal;
    if (!internal) return external;
    const anySignals = AbortSignal.any;
    if (typeof anySignals === 'function') return anySignals.call(AbortSignal, [external, internal]);
    // Fallback: forward aborts.
    const ctrl = new AbortController();
    const onAbort = (): void | Error => ctrl.abort(external.reason ?? new Error('aborted'));
    external.addEventListener('abort', onAbort, { once: true });
    internal.addEventListener('abort', onAbort, { once: true });
    return ctrl.signal;
}

async function postChat(
    url: string,
    body: Record<string, unknown>,
    timeoutMs: number,
    signal: AbortSignal | undefined
): Promise<Response> {
    const internal = new AbortController();
    const timer = setTimeout(() => internal.abort(new Error('timeout')), timeoutMs);
    try {
        return await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: combineSignals(signal, internal.signal),
        });
    } finally {
        clearTimeout(timer);
    }
}

export { postChat };
