const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

// Sends one message to POST /api/chat and returns the reply text.
// Throws an Error whose message can be shown to the user, or an
// AbortError when the request is cancelled through `signal`.
export async function sendMessage(message, signal) {
    let response;

    try {
        response = await fetch(`${API_URL}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message }),
            signal
        });
    } catch (error) {
        if (error.name === "AbortError") throw error;
        throw new Error("Can't reach the server. Check that it is running and try again.");
    }

    let data = null;

    try {
        data = await response.json();
    } catch (error) {
        if (error.name === "AbortError") throw error;
        // Not JSON: handled below.
    }

    if (response.status >= 500) {
        throw new Error("The assistant couldn't answer just now. Please try again.");
    }

    if (!response.ok) {
        throw new Error(data?.error || "Your message couldn't be sent. Please try again.");
    }

    if (typeof data?.reply !== "string") {
        throw new Error("The server sent an unexpected answer. Please try again.");
    }

    return data.reply;
}
