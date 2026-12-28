import { STATUS_CODES } from "../Constants/statusCodes.mjs";
import * as placeService from "../Services/placeService.mjs";
import { AppError } from "../Utils/AppError.mjs";

const isAdmin = (req) => req.user?.role === "ADMIN";

export async function listPlaces(req, res) {
    if (!req.filters.verified && !isAdmin(req)) {
        throw new AppError("Only admins can see unchecked places.", STATUS_CODES.FORBIDDEN);
    }

    res.status(STATUS_CODES.OK).json(await placeService.listPlaces(req.filters));
}

export async function getPlace(req, res) {
    const place = await placeService.getPlace(req.params.id, isAdmin(req));
    res.status(STATUS_CODES.OK).json({ place });
}

export async function createPlace(req, res) {
    const place = await placeService.createPlace(req.body, req.user.id);
    res.status(STATUS_CODES.CREATED).json({ place });
}

export async function updatePlace(req, res) {
    const place = await placeService.updatePlace(req.params.id, req.body);
    res.status(STATUS_CODES.OK).json({ place });
}

export async function deletePlace(req, res) {
    await placeService.deletePlace(req.params.id);
    res.status(STATUS_CODES.NO_CONTENT).end();
}
