import { Router } from "express";
import * as conversationController from "../Controllers/conversationController.mjs";
import { messageLimiter } from "../Middleware/rateLimiters.mjs";
import { requireAuth } from "../Middleware/requireAuth.mjs";
import { validate } from "../Middleware/validate.mjs";
import { renameConversationSchema, sendMessageSchema } from "../Utils/schemas.mjs";

const router = Router();

// Every route below needs a logged-in user
router.use(requireAuth);

router.post("/", conversationController.createConversation);
router.get("/", conversationController.listConversations);
router.get("/:id", conversationController.getConversation);
router.patch(
    "/:id",
    validate(renameConversationSchema),
    conversationController.renameConversation
);
router.delete("/:id", conversationController.deleteConversation);
router.post(
    "/:id/messages",
    messageLimiter,
    validate(sendMessageSchema),
    conversationController.sendMessage
);

export default router;
