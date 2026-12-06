import { h } from "../../../vendor/mite.js";

// minimal markdown parser
const md = (m) => {
    return m
        .replace(/^(#+) (.*)$/gm, (_,h,t) => `<h${h.length}>${t}</h${h.length}>`)
        .replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1">') // images
        .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
        .replace(/\*(.+?)\*/g, '<i>$1</i>')
        .replace(/`(.+?)`/g, '<code>$1</code>')
        .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>') // [text](url)
        .replace(/(?<![">])https?:\/\/[^\s<>")]*[^\s<>".)]/g, '<a href="$&">$&</a>') // autolink
        .replace(/^- (.*)$/gm, '<li>$1</li>');
}

/** Render message content. Plain text with preserved whitespace — semantic and safe. */
// export const format = (content) => content || "";
export const format = (content) => md(content) || "";

export function Message({ message }) {
    return h("article", { class: `message ${message.role}` }, [
        h("header", {}, message.role === "user" ? "You" : "Assistant"),message.thinking && h("details", {}, [
            h("summary", {}, "Thinking"),
            h("div", { class: "content" }, format(message.thinking)),
        ]),
        // h("div", { class: "content" }, format(message.content)),
        h("div", { class: "content", html: format(message.content)}),
    ]);
}

export function Messages({ state }) {
    return h("section", { id: "messages", class: "messages", "aria-live": "polite", "aria-label": "Conversation" },[
        state.messages.length === 0
            ? h("p", {}, "No messages yet. Say something below.")
            : state.messages.map((message, i) => h(Message, { key: i, message })),
    ]);
}
