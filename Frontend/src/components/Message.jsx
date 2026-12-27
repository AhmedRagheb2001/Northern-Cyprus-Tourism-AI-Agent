import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkLineBreaks from "../remarkLineBreaks.js";

const markdownComponents = {
    a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
    // Wide tables scroll on their own instead of stretching the page.
    table: ({ node, ...props }) => (
        <div className="table-wrap">
            <table {...props} />
        </div>
    )
};

// dir="auto" lays out Arabic, Hebrew and Persian text right to left.
export default function Message({ ref, role, text }) {
    if (role === "user") {
        return (
            <article ref={ref} className="message message-user" aria-label="You">
                <p dir="auto">{text}</p>
            </article>
        );
    }

    return (
        <article ref={ref} className="message message-assistant" aria-label="Assistant" dir="auto">
            <Markdown remarkPlugins={[remarkGfm, remarkLineBreaks]} components={markdownComponents}>
                {text}
            </Markdown>
        </article>
    );
}
