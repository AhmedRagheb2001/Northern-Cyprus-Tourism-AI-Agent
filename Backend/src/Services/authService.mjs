import { prisma } from "../Config/prisma.mjs";
import { STATUS_CODES } from "../Constants/statusCodes.mjs";
import { AppError } from "../Utils/AppError.mjs";
import { hashPassword, verifyPassword } from "../Utils/password.mjs";

export async function registerUser({ name, email, password }) {
    const passwordHash = await hashPassword(password);

    try {
        return await prisma.user.create({ data: { name, email, passwordHash } });
    } catch (error) {
        // P2002: the email is already in the table
        if (error.code === "P2002") {
            throw new AppError("This email is already registered.", STATUS_CODES.CONFLICT);
        }
        throw error;
    }
}

export async function loginUser({ email, password }) {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!(await verifyPassword(password, user?.passwordHash))) {
        // The same message for both cases, so it doesn't reveal which emails exist
        throw new AppError("Wrong email or password.", STATUS_CODES.UNAUTHORIZED);
    }

    return user;
}

// Finds or creates the account for a Google profile with a verified email.
export async function loginGoogleUser({ googleId, email, name }) {
    const existing = await prisma.user.findUnique({ where: { googleId } });
    if (existing) return existing;

    // Sign-up doesn't verify emails, so someone else may have registered this
    // address with their own password. Google has now proved who owns it, so
    // remove that password (this also ends its sessions). The owner can set a
    // new one from their profile.
    return prisma.user.upsert({
        where: { email },
        update: { googleId, passwordHash: null },
        create: { googleId, email, name }
    });
}
