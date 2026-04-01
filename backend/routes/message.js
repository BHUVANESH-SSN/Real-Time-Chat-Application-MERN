import express from "express";
import { createMessage, getMessages } from "../controllers/messageController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:chatId", requireAuth, getMessages);
router.post("/", requireAuth, createMessage);

export default router;
