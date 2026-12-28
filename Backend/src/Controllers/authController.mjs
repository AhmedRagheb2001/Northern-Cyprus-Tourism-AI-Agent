import { randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "../Config/env.mjs";
import { STATUS_CODES } from "../Constants/statusCodes.mjs";
import { loginGoogleUser, loginUser, registerUser } from "../Services/authService.mjs";
import {
    getGoogleLoginUrl,
    getGoogleProfile,
    isGoogleConfigured
} from "../Services/googleService.mjs";
import { toPublicUser } from "../Utils/publicUser.mjs";
import { endSession, startSession } from "../Utils/session.mjs";

const STATE_COOKIE = "google_state";

const stateCookieOptions = {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/api/auth/google"
};

export async function register(req, res) {
    const user = await registerUser(req.body);
    startSession(res, user);
    res.status(STATUS_CODES.CREATED).json({ user: toPublicUser(user) });
}

export async function login(req, res) {
    const user = await loginUser(req.body);
    startSession(res, user);
    res.status(STATUS_CODES.OK).json({ user: toPublicUser(user) });
}

export function logout(req, res) {
    endSession(res);
    res.status(STATUS_CODES.NO_CONTENT).end();
}

// The browser opens the two Google routes as pages, so problems go back to the
// frontend as ?authError=... and not as JSON.
function redirectWithError(res, reason) {
    res.redirect(`${env.clientUrl}/?authError=${reason}`);
}

export function startGoogleLogin(req, res) {
    if (!isGoogleConfigured) return redirectWithError(res, "google_unavailable");

    // Google sends this value back, which proves the login began in this browser.
    const state = randomBytes(32).toString("hex");

    res.cookie(STATE_COOKIE, state, { ...stateCookieOptions, maxAge: 10 * 60 * 1000 });
    res.redirect(getGoogleLoginUrl(state));
}

function isSameState(expected, received) {
    if (typeof expected !== "string" || typeof received !== "string") return false;

    const a = Buffer.from(expected);
    const b = Buffer.from(received);

    return a.length === b.length && timingSafeEqual(a, b);
}

export async function finishGoogleLogin(req, res) {
    const { code, state, error } = req.query;
    const expectedState = req.cookies[STATE_COOKIE];

    res.clearCookie(STATE_COOKIE, stateCookieOptions);

    if (!isGoogleConfigured) return redirectWithError(res, "google_unavailable");
    if (error) return redirectWithError(res, "google_cancelled");

    if (typeof code !== "string" || !isSameState(expectedState, state)) {
        return redirectWithError(res, "google_failed");
    }

    try {
        const user = await loginGoogleUser(await getGoogleProfile(code));
        startSession(res, user);
    } catch (err) {
        // Only the message: the full error can contain the client secret
        console.error("Google login failed:", err.message);
        return redirectWithError(res, "google_failed");
    }

    res.redirect(env.clientUrl);
}
