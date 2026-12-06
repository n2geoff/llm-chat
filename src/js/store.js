import { local } from "../vendor/mite.js";

const SETTINGS_KEY = "llm-chat-settings";
const CHAT_KEY = "llm-chat-messages";

export const DEFAULT_SETTINGS = {
    url: "http://127.0.0.1:8888", // OpenAI-compatible server (with or without /v1)
    key: "",                      // Bearer token, if the server requires auth
    model: "",                    // default model selection (empty = first available)
    max_tokens: 1024,             // max response tokens (0 = server default)
    think: false,                 // request reasoning/thinking from capable models
};

export const loadSettings = () => ({ ...DEFAULT_SETTINGS, ...(local.get(SETTINGS_KEY) || {}) });

export const saveSettings = (patch) => local.update(SETTINGS_KEY, patch);

export const loadMessages = () => local.get(CHAT_KEY) || [];

export const saveMessages = (messages) => local.set(CHAT_KEY, messages);
