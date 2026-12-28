import { prisma } from "../Config/prisma.mjs";
import { STATUS_CODES } from "../Constants/statusCodes.mjs";
import { AppError } from "../Utils/AppError.mjs";
import { hashPassword, verifyPassword } from "../Utils/password.mjs";

// Accounts that only use Google have no password to check.
async function confirmPassword(user, password) {
    if (!user.passwordHash) return;

    if (!password) {
        throw new AppError("Please enter your current password.", STATUS_CODES.BAD_REQUEST);
    }

    // 403, not 401: the user is logged in, only this password is wrong
    if (!(await verifyPassword(password, user.passwordHash))) {
        throw new AppError("The current password is wrong.", STATUS_CODES.FORBIDDEN);
    }
}

export function updateProfile(userId, data) {
    return prisma.user.update({ where: { id: userId }, data });
}

export async function changePassword(user, { currentPassword, newPassword }) {
    await confirmPassword(user, currentPassword);

    return prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: await hashPassword(newPassword) }
    });
}

export async function deleteAccount(user, password) {
    await confirmPassword(user, password);

    try {
        await prisma.user.delete({ where: { id: user.id } });
    } catch (error) {
        // P2003: the database keeps users who have bookings or tourism records
        if (error.code === "P2003") {
            throw new AppError(
                "This account has bookings or tourism records, so it can't be deleted.",
                STATUS_CODES.CONFLICT
            );
        }
        throw error;
    }
}
