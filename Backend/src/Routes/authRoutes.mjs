import { Router } from "express";
import * as authController from "../Controllers/authController.mjs";
import { passwordLimiter, registerLimiter } from "../Middleware/rateLimiters.mjs";
import { validate } from "../Middleware/validate.mjs";
import { loginSchema, registerSchema } from "../Utils/schemas.mjs";

const router = Router();

router.post("/register", registerLimiter, validate(registerSchema), authController.register);
router.post("/login", passwordLimiter, validate(loginSchema), authController.login);
router.post("/logout", authController.logout);
router.get("/google", authController.startGoogleLogin);
router.get("/google/callback", authController.finishGoogleLogin);

export default router;
