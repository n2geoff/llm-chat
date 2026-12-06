import { h, $ } from "../../../vendor/mite.js";
import { clearAll, updateSettings } from "../../actions.js";

/** API settings page — uncontrolled form, read on submit. */
export function SettingsView({ state, update }) {
    const s = state.settings;

    return h("section", { class: "settings" }, [
        h("h1", {}, "Settings"),
        h("form", {
                onsubmit: (e) => {
                    e.preventDefault();
                    const form = $(e.target);
                    if (
                        !form.validate((bad) =>
                            bad.forEach((el) =>
                                el.setAttribute("aria-invalid", "true"),
                            ),
                        )
                    )
                        return;
                    const data = form.data();
                    updateSettings(
                        { state, update },
                        {
                            url: data.url,
                            key: data.key,
                            model: data.model,
                            max_tokens: Number(data.max_tokens) || 0,
                            think: !!e.target.elements.think.checked,
                        },
                    );
                    location.hash = "#/";
                },
            },
            [
                h("label", { for: "url" }, "Server URL"),
                h("input", {id: "url",name: "url",type: "url",value: s.url,required: true}),

                h("label", { for: "key" },"API key (Bearer token, if required)"),
                h("input", {
                    id: "key",
                    name: "key",
                    type: "password",
                    value: s.key,
                    placeholder: "Sent as Authorization: Bearer <key>",
                }),

                h("label", { for: "model" }, "Default model"),
                h("input", {
                    id: "model",
                    name: "model",
                    type: "text",
                    value: s.model,
                    placeholder: "Empty = first available",
                }),

                h("label",{ for: "max_tokens" },"Max response tokens (0 = server default)"),
                h("input", {
                    id: "max_tokens",
                    name: "max_tokens",
                    type: "number",
                    value: s.max_tokens,
                    min: 0,
                    max: 1048576,
                    step: 256,
                }),
                h("fieldset", {style:"margin-top: 1rem"}, [
                    h("label", {for: "think"}, [
                        h("input", { id: "think", name: "think", type: "checkbox", checked: s.think }),
                        "Thinking (for thinking-capable models)"
                    ]),
                ]),
                h("div", {style: "margin: 1rem 0"}, [
                    h("button", { type: "submit" }, "Save settings"),
                ]),
            ],
        ),
        h("h2", {}, "Data"),
        h("button", { type: "button", onclick: () => clearAll({ update }) },"Delete all chats"),
    ]);
}
