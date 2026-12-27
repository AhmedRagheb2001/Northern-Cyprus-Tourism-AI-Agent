import { useEffect, useRef, useState } from "react";
import { sendMessage } from "./api.js";
import Composer from "./components/Composer.jsx";
import Message from "./components/Message.jsx";
import Welcome from "./components/Welcome.jsx";

export default function App() {
    // Each message: { id, role: "user" | "assistant", text }
    const [messages, setMessages] = useState([]);
    const [draft, setDraft] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const requestRef = useRef(null);
    const inputRef = useRef(null);
    const lastMessageRef = useRef(null);
    const statusRef = useRef(null);

    // Cancel a pending request if the page goes away.
    useEffect(() => () => requestRef.current?.abort(), []);

    // Show a new reply from its first line; otherwise keep the status in view.
    useEffect(() => {
        if (isLoading || error) {
            statusRef.current?.scrollIntoView({ block: "end" });
        } else {
            lastMessageRef.current?.scrollIntoView({ block: "start" });
        }
    }, [messages, isLoading, error]);

    function addMessage(role, text) {
        setMessages((current) => [...current, { id: crypto.randomUUID(), role, text }]);
    }

    async function requestReply(text) {
        const controller = new AbortController();
        requestRef.current = controller;
        setError(null);
        setIsLoading(true);

        try {
            const reply = await sendMessage(text, controller.signal);
            if (!controller.signal.aborted) addMessage("assistant", reply);
        } catch (err) {
            if (!controller.signal.aborted) setError(err.message);
        } finally {
            // Ignore the end of a request that was cancelled or replaced.
            if (requestRef.current === controller) {
                requestRef.current = null;
                setIsLoading(false);
            }
        }
    }

    function handleSend(value) {
        const text = value.trim();
        if (!text || requestRef.current) return;

        addMessage("user", text);
        setDraft("");
        inputRef.current?.focus();
        requestReply(text);
    }

    function handleStop() {
        requestRef.current?.abort();
        setError("You stopped this answer.");
        inputRef.current?.focus();
    }

    function handleRetry() {
        const lastMessage = messages.at(-1);
        if (lastMessage?.role === "user" && !requestRef.current) requestReply(lastMessage.text);
    }

    function handleClear() {
        requestRef.current?.abort();
        setMessages([]);
        setError(null);
        inputRef.current?.focus();
    }

    return (
        <div className="app">
            <header className="header">
                <h1 className="brand">North Cyprus Travel AI</h1>
                {messages.length > 0 && (
                    <button type="button" className="button" onClick={handleClear}>
                        Clear chat
                    </button>
                )}
            </header>

            <main className="scroll">
                <div className="column">
                    {messages.length === 0 && <Welcome onPick={handleSend} />}

                    <div className="messages" role="log" aria-label="Conversation">
                        {messages.map((message, index) => (
                            <Message
                                key={message.id}
                                ref={index === messages.length - 1 ? lastMessageRef : null}
                                role={message.role}
                                text={message.text}
                            />
                        ))}
                    </div>

                    <div ref={statusRef}>
                        {isLoading && (
                            <p className="thinking" role="status">
                                Writing an answer
                                <span className="dots" aria-hidden="true">
                                    <i /><i /><i />
                                </span>
                            </p>
                        )}
                        {error && (
                            <div className="error" role="alert">
                                <p>{error}</p>
                                <button type="button" className="button" onClick={handleRetry}>
                                    Try again
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Composer
                inputRef={inputRef}
                value={draft}
                onChange={setDraft}
                onSend={() => handleSend(draft)}
                onStop={handleStop}
                isLoading={isLoading}
            />
        </div>
    );
}
