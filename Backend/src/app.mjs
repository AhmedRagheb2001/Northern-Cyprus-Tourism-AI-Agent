
import express from "express";
import cors from "cors";
import helmet from "helmet";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// Configure Groq
const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});

// Middleware
app.use(cors({
    origin: "*"
}));

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Default Get Route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to Northern Cyprus AI Agent API"
    });
});

// AI Chat Route
app.post("/api/chat", async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                error: "Please provide a valid message."
            });
        }

        // Send tourist's message to Groq
        const completion = await groq.chat.completions.create({
            model: "openai/gpt-oss-120b",

            messages: [
                {
                    role: "system",
                    content: `
                        You are North Cyprus Travel AI,
                        a helpful multilingual tourism assistant.

                        Your responsibilities:
                        - Help tourists plan trips in North Cyprus.
                        - Respond in the user's language.
                        - Ask about budget, duration, accommodation
                          and transportation when necessary.
                        - Give practical tourism suggestions.
                        - Be friendly and helpful.

                        Important:
                        - Never invent opening hours or transport schedules.
                        - Never claim information is verified without
                          checking a reliable source.
                        - Explain when you do not know something.
                        - Do not invent prices or travel times.
                    `
                },
                {
                    role: "user",
                    content: message
                }
            ]
        });

        // Extract AI response
        const aiReply = completion.choices[0]?.message?.content;

        res.status(200).json({
            reply: aiReply || "Sorry, I could not generate a response."
        });

    } catch (error) {
        console.error("Groq API error:", error);

        res.status(500).json({
            error: "Something went wrong while contacting Groq AI."
        });
    }
});

export default app;
