import { $ } from "../vendor/mite.js";
import { fetchModels, streamChat } from "./api.js";
import { saveMessages, saveSettings } from "./store.js";

let controller = null;

const scrollBottom = () => {
    const el = $("#messages").el[0];
    if (el) el.scrollTop = el.scrollHeight;
};

export async function refreshModels({ state, update }) {
    try {
        const models = await fetchModels(state.settings);
        const model = models.includes(state.model) ? state.model : (state.settings.model || models[0] || "");
        update({ models, model, error: null });
    } catch (err) {
        update({ models: [], error: err.message });
    }
}

export function send({ state, update }, text) {
    text = (text || "").trim();
    if (!text || state.streaming) return;
    if (!state.model) return update({ error: "Please select a model first." });

    const s = state.settings;
    let messages = [...state.messages, { role: "user", content: text }];
    const reply = { role: "assistant", content: "", thinking: "" };
    messages = [...messages, reply];
    update({ messages, error: null, streaming: true });

    controller = new AbortController();

    (async () => {
        try {
            // Only the user-visible turns go to the model; the streaming reply is local.
            const history = messages.slice(0, -1);
            for await (const chunk of streamChat({
                  url: s.url, key: s.key, model: state.model,
                  messages: history, think: s.think, max_tokens: s.max_tokens,
                  signal: controller.signal,
            })) {
                const delta = chunk.choices?.[0]?.delta || {};
                const reasoning = delta.reasoning_content ?? delta.reasoning ?? delta.thinking;
                if (reasoning) reply.thinking += reasoning;
                if (delta.content) reply.content += delta.content;
                messages = [...messages.slice(0, -1), { ...reply }];
                update({ messages });
                scrollBottom();
            }
        } catch (err) {
            if (err.name !== "AbortError") {
                messages = [...messages.slice(0, -1), { ...reply, content: reply.content || `Error: ${err.message}` }];
                update({ messages, error: err.message });
            }
        } finally {
            controller = null;
            update({ streaming: false });
            saveMessages(messages);
        }
  })();
}

export function stop() {
    controller?.abort();
    controller = null;
}

export function newChat({ update }) {
    update({ messages: [], error: null });
    saveMessages([]);
}

export function clearAll({ update }) {
    if (!confirm("Delete all chats? This cannot be undone.")) return;
    update({ messages: [], error: null });
    saveMessages([]);
}

export function updateSettings({ state, update }, patch) {
    const settings = saveSettings({ ...state.settings, ...patch });
    update({ settings, ...(patch.model !== undefined ? { model: patch.model } : {}) });
    refreshModels({ state: { ...state, settings }, update });
}
