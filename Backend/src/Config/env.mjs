import "dotenv/config";

function required(name) {
    const value = process.env[name];

    if (!value) {
        throw new Error(`${name} is missing. Add it to Backend/.env (see .env.example).`);
    }

    return value;
}

const jwtSecret = required("JWT_SECRET");

if (jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must have at least 32 characters.");
}

export const env = Object.freeze({
    isProduction: process.env.NODE_ENV === "production",
    databaseUrl: required("DATABASE_URL"),
    jwtSecret,

    // Address of the frontend, without a slash at the end
    clientUrl: (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, ""),

    // Google login stays off until these are filled in
    googleClientId: process.env.GOOGLE_CLIENT_ID || "",
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    googleCallbackUrl:
        process.env.GOOGLE_CALLBACK_URL || "http://localhost:5000/api/auth/google/callback"
});
