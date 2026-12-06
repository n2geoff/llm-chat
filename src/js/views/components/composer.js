import { h } from "../../../vendor/mite.js";

/** Uncontrolled composer: Enter sends, Shift+Enter adds a newline. */
export function Composer({ onsend }) {
    return h("form", {
        onsubmit: (e) => {
            e.preventDefault();
            const input = e.target.elements.message;
            onsend(input.value);
            input.value = "";
            input.focus();
        },
        onkeydown: (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.target.requestSubmit();
            }
        },
    }, [
        h("textarea", { name: "message", rows: 3, placeholder: "Type your message…", "aria-label": "Message" }),
        h("br"),
        h("button", { type: "submit" }, "Send"),
    ]);
}
