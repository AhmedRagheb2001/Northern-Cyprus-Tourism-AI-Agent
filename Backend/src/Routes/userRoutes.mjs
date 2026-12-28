import { Router } from "express";
import * as userController from "../Controllers/userController.mjs";
import { passwordLimiter } from "../Middleware/rateLimiters.mjs";
import { requireAuth } from "../Middleware/requireAuth.mjs";
import { validate } from "../Middleware/validate.mjs";
import {
    changePasswordSchema,
    deleteAccountSchema,
    updateProfileSchema
} from "../Utils/schemas.mjs";

const router = Router();

// Every route below needs a logged-in user
router.use(requireAuth);

router.get("/me", userController.getMe);
router.patch("/me", validate(updateProfileSchema), userController.updateMe);
router.patch(
    "/me/password",
    passwordLimiter,
    validate(changePasswordSchema),
    userController.changeMyPassword
);
router.delete("/me", passwordLimiter, validate(deleteAccountSchema), userController.deleteMe);

export default router;
