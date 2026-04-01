import express from "express";
import {
  getCurrentUser,
  githubAuth,
  githubCallback,
  googleAuth,
  googleCallback,
  logout,
  setUsername,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);
router.get("/github", githubAuth);
router.get("/github/callback", githubCallback);
router.get("/me", requireAuth, getCurrentUser);
router.post("/username", requireAuth, setUsername);
router.post("/logout", logout);

export default router;
