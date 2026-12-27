import { useEffect } from "react";

const MAX_LENGTH = 4000;

export default function Composer({ inputRef, value, onChange, onSend, onStop, isLoading }) {
    // Grow the box with its content; CSS sets the maximum height.
    useEffect(() => {
        const input = inputRef.current;
        input.style.height = "auto";
        input.style.height = `${input.scrollHeight}px`;
    }, [inputRef, value]);

    function handleSubmit(event) {
        event.preventDefault();
        onSend();
    }

    function handleKeyDown(event) {
        // isComposing: Enter is confirming a character in an input method editor.
        if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            onSend();
        }
    }

    return (
        <footer className="footer">
            <form className="composer" onSubmit={handleSubmit}>
                <textarea
                    ref={inputRef}
                    rows={1}
                    dir="auto"
                    autoFocus
                    aria-label="Your message"
                    placeholder="Ask about your trip"
                    maxLength={MAX_LENGTH}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    onKeyDown={handleKeyDown}
                />
                {isLoading ? (
                    <button key="stop" type="button" className="button" onClick={onStop}>
                        Stop
                    </button>
                ) : (
                    <button
                        key="send"
                        type="submit"
                        className="button button-primary"
                        disabled={!value.trim()}
                    >
                        Send
                    </button>
                )}
            </form>
            <p className="note">
                AI answers can be wrong. Check opening hours, prices and transport before you go.
            </p>
        </footer>
    );
}
