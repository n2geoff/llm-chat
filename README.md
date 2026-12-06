# Mite LLM Chat

A minimal, semantic-HTML chat interface for **any OpenAI-compatible LLM server** — local or remote — built with [MiteJS](https://github.com/n2geoff/mite) (full build) and styled with [nativish.css](https://github.com/n2geoff/styles-it/blob/main/src/nativish.css).

No build step, no framework — just ES modules. Serve the `src/` folder and go:

> `python -m http.server`, `npm run dev` (Neutralino), `live-server`, whatever...

## Structure

```
src/
├── index.html              # minimal shell: mounts #app
├── css/
│   ├── mite.css            # base styles (nativish)
│   └── app.css             # layout additions (imports mite.css)
├── icons/                  # app + tray icons
├── images/                 # screenshot
├── vendor/
│   └── mite.js             # MiteJS full bundle (h, mount, route, signal, local, http, $)
└── js/
    ├── app.js              # entry: routes (#/ chat, #/settings)
    ├── api.js              # OpenAI-compatible /v1/models + streaming /v1/chat/completions
    ├── store.js            # localStorage persistence (settings + chat)
    ├── actions.js          # side-effect logic (send, stream, settings, clear)
    ├── tray.js             # Neutralino tray menu
    └── views/
        ├── pages/          # route-level views
        │   ├── chat.js     # chat page (header, messages, composer, model select)
        │   └── settings.js # settings page
        └── components/     # reusable view functions
            ├── layout.js       # app shell + nav
            ├── messages.js     # message list (semantic <article>)
            ├── composer.js     # message form (Enter sends, Shift+Enter newline)
            └── model-select.js # model dropdown
```

## Features

- **Streaming chat** against `/v1/chat/completions` (SSE), with Stop button
- **Model selection** fetched from `/v1/models`, with a default model in settings
- **Bearer token auth** for servers that require an API key
- **Thinking / reasoning display** — `reasoning_content` deltas render in a `<details>` block
- **Max response tokens** configurable in settings
- **Chat history** persisted in localStorage

## Compatibility

Any server speaking the OpenAI API works: Unsloth, LM Studio, llama.cpp server,
vLLM, and other `/v1`-compatible endpoints. The base URL can be given with or
without the `/v1` suffix.

> **CORS:** the server must allow browser origins
> (`Access-Control-Allow-Origin`). Most OpenAI-compatible servers
> (LM Studio, llama.cpp, vLLM) do by default.
>
> The API key (Bearer token) is required — Unsloth prints the endpoint URL and
> key to the console when you load a model.

## Settings

All settings live in localStorage under `llm-chat-settings`:

| Setting      | Default                | Description                                  |
| ------------ | ---------------------- | -------------------------------------------- |
| `url`        | `http://127.0.0.1:8888`| Server base URL (with or without `/v1`)      |
| `key`        | *(empty)*              | Bearer token, sent if set                    |
| `model`      | *(first available)*    | Default model selection                      |
| `max_tokens` | `1024`                 | Max response tokens (`0` = server default)   |
| `think`      | `false`                | Request reasoning from capable models        |

> Note: the API key is stored in plain localStorage, as everything else here is local-only.

## Goals

- Keep it small
- Keep it useful
- Keep it server-agnostic
