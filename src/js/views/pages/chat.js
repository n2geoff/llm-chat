import { h } from "../../../vendor/mite.js";
import { Messages } from "../components/messages.js";
import { Composer } from "../components/composer.js";
import { ModelSelect } from "../components/model-select.js";
import { send, stop, newChat, refreshModels } from "../../actions.js";

export function ChatView({ state, update }) {
    return h("section", { class: "chat" }, [
        h("header", { class: "chat-header" }, [
            h("h1", {}, "Chat"),
            h("button", {onclick: () => newChat({ update }) }, "New chat"),
        ]),
        state.error && h("p", { class: "error", role: "alert" }, state.error),
        Messages({ state }),
        h("footer", {}, [
            ModelSelect({ state, update }),
            Composer({ onsend: (text) => send({ state, update }, text) }),
            h("div", {}, [
                state.streaming
                    ? h("button",{ type: "button", onclick: () => stop() },"Stop")
                    : h("button", {type: "button",onclick: () => refreshModels({ state, update })},"Refresh models"),
                state.streaming && h("span", {}, "Assistant is responding…"),
            ]),
        ]),
    ]);
}
