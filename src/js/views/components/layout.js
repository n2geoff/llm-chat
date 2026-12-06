import { h } from "../../../vendor/mite.js";

/** App shell: site nav above routed content. */
export function Layout({ content }) {
    return h("fragment", {}, [
        h("nav", { "aria-label": "Main" }, [
            h("a", { href: "#/", "data-nav": "chat" }, "Chat"),
            h("a", { href: "#/settings", "data-nav": "settings" }, "Settings"),
        ]),
        content,
    ]);
}
