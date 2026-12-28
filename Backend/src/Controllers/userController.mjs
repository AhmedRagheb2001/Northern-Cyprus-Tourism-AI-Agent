import { STATUS_CODES } from "../Constants/statusCodes.mjs";
import * as userService from "../Services/userService.mjs";
import { toPublicUser } from "../Utils/publicUser.mjs";
import { endSession, startSession } from "../Utils/session.mjs";

export function getMe(req, res) {
    res.status(STATUS_CODES.OK).json({ user: toPublicUser(req.user) });
}

export async function updateMe(req, res) {
    const user = await userService.updateProfile(req.user.id, req.body);
    res.status(STATUS_CODES.OK).json({ user: toPublicUser(user) });
}

export async function changeMyPassword(req, res) {
    const user = await userService.changePassword(req.user, req.body);
    // The change ended every session, so start a new one for this browser
    startSession(res, user);
    res.status(STATUS_CODES.OK).json({ user: toPublicUser(user) });
}

export async function deleteMe(req, res) {
    await userService.deleteAccount(req.user, req.body.password);
    endSession(res);
    res.status(STATUS_CODES.NO_CONTENT).end();
}
