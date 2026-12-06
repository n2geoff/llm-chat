/**
 * Generic OpenAI-compatible chat API client.
 * Works with any server exposing /v1/models and /v1/chat/completions
 * (Unsloth, LM Studio, llama.cpp, vLLM, etc).
 */

const authHeaders = (key) => (key ? { Authorization: `Bearer ${key}` } : {});

/** Normalize base URL: accepts "http://host:port" or "http://host:port/v1". */
const apiBase = (url) => {
    const base = url.replace(/\/+$/, "");
    return base.endsWith("/v1") ? base : `${base}/v1`;
};

/** Fetch the list of model names (OpenAI /v1/models). */
export async function fetchModels({ url, key }) {
    const res = await fetch(`${apiBase(url)}/models`, {
        headers: authHeaders(key),
    });
    if (!res.ok)
        throw new Error(
            `Failed to fetch models (${res.status} ${res.statusText})`,
        );
    const data = await res.json();
    return (data.data || []).map((m) => m.id);
}

/**
 * Stream a chat completion (OpenAI /v1/chat/completions, SSE).
 * Yields one parsed delta object per chunk.
 */
export async function* streamChat({
    url,
    key,
    model,
    messages,
    think,
    max_tokens,
    signal,
}) {
    const body = { model, messages, stream: true };
    if (max_tokens) body.max_tokens = Number(max_tokens);
    // Some servers accept a thinking/reasoning toggle; harmless if ignored.
    if (think) body.think = true;

    const res = await fetch(`${apiBase(url)}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders(key) },
        body: JSON.stringify(body),
        signal,
    });
    if (!res.ok) {
        let detail = "";
        try {
            detail = (await res.json())?.error?.message || "";
        } catch {
            /* ignore */
        }
        throw new Error(
            `Chat request failed (${res.status})${detail ? `: ${detail}` : ""}`,
        );
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        // SSE: events are separated by blank lines; we only need the data: lines.
        let newline;
        while ((newline = buffer.indexOf("\n")) >= 0) {
            const line = buffer.slice(0, newline).trim();
            buffer = buffer.slice(newline + 1);
            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (payload === "[DONE]") return;
            yield JSON.parse(payload);
        }
    }
}
