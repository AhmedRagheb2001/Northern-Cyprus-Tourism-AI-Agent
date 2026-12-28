import { OAuth2Client } from "google-auth-library";
import { env } from "../Config/env.mjs";

export const isGoogleConfigured = Boolean(env.googleClientId && env.googleClientSecret);

function createClient() {
    return new OAuth2Client({
        clientId: env.googleClientId,
        clientSecret: env.googleClientSecret,
        redirectUri: env.googleCallbackUrl
    });
}

export function getGoogleLoginUrl(state) {
    return createClient().generateAuthUrl({
        scope: ["openid", "email", "profile"],
        prompt: "select_account",
        state
    });
}

// Exchanges the code from Google for the user's verified profile.
export async function getGoogleProfile(code) {
    const client = createClient();
    const { tokens } = await client.getToken(code);
    const ticket = await client.verifyIdToken({
        idToken: tokens.id_token,
        audience: env.googleClientId
    });
    const profile = ticket.getPayload();

    if (!profile?.email || !profile.email_verified) {
        throw new Error("The Google account has no verified email.");
    }

    const email = profile.email.toLowerCase();

    return { googleId: profile.sub, email, name: profile.name || email.split("@")[0] };
}
