import express from "express";
import { createChat, getChats } from "../controllers/chatController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", requireAuth, getChats);
router.post("/create", requireAuth, createChat);

export default router;
