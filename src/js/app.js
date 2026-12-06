import { route } from "../vendor/mite.js";
import { loadSettings, loadMessages } from "./store.js";
import { refreshModels } from "./actions.js";
import { ChatView } from "./views/pages/chat.js";
import { SettingsView } from "./views/pages/settings.js";
import { Layout } from "./views/components/layout.js";

const state = route("#app", {
    "/": ChatView,
    "/settings": SettingsView,
    "404": () => { location.hash = "#/"; },
}, {
    settings: loadSettings(),
    messages: loadMessages(),
    models: [],
    model: loadSettings().model,
    streaming: false,
    error: null,
}, { layout: Layout });

refreshModels({ state: state.val(), update: (patch) => state.update(patch) });
