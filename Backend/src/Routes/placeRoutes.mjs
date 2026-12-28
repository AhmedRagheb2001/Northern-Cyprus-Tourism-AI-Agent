import { Router } from "express";
import * as placeController from "../Controllers/placeController.mjs";
import { loadUser, requireAdmin } from "../Middleware/requireAuth.mjs";
import { validate, validateQuery } from "../Middleware/validate.mjs";
import {
    createPlaceSchema,
    listPlacesSchema,
    updatePlaceSchema
} from "../Utils/placeSchemas.mjs";

const router = Router();

// Everyone can read. loadUser is only there to recognise admins.
router.get("/", loadUser, validateQuery(listPlacesSchema), placeController.listPlaces);
router.get("/:id", loadUser, placeController.getPlace);

router.post("/", requireAdmin, validate(createPlaceSchema), placeController.createPlace);
router.patch("/:id", requireAdmin, validate(updatePlaceSchema), placeController.updatePlace);
router.delete("/:id", requireAdmin, placeController.deletePlace);

export default router;
