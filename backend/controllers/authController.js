import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  buildGitHubAuthUrl,
  buildGoogleAuthUrl,
  exchangeGitHubCodeForUser,
  exchangeGoogleCodeForUser,
} from "../utils/oauth.js";
import {
  clearAuthCookie,
  getFrontendAppUrl,
  sanitizeUser,
  setAuthCookie,
  signAuthToken,
} from "../utils/auth.js";

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,24}$/;

const redirectToFrontend = (res, searchParams = {}) => {
  const url = new URL("/auth/callback", getFrontendAppUrl());

  Object.entries(searchParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  res.redirect(url.toString());
};

const upsertOAuthUser = async (profile) => {
  const existingUser = await User.findOne({
    oauthProvider: profile.oauthProvider,
    oauthId: profile.oauthId,
  });

  if (existingUser) {
    existingUser.email = profile.email;
    existingUser.profilePic = profile.profilePic;
    await existingUser.save();
    return existingUser;
  }

  return User.create(profile);
};

const completeOAuthLogin = async (res, profile) => {
  const user = await upsertOAuthUser(profile);
  const token = signAuthToken(user._id.toString());
  setAuthCookie(res, token);

  redirectToFrontend(res, {
    setup: user.username ? "0" : "1",
    provider: profile.oauthProvider,
  });
};

export const googleAuth = (req, res) => {
  res.redirect(buildGoogleAuthUrl());
};

export const googleCallback = async (req, res, next) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      return redirectToFrontend(res, { error: "missing_google_callback_data" });
    }

    const payload = jwt.verify(state, process.env.JWT_SECRET);
    if (payload.provider !== "google") {
      return redirectToFrontend(res, { error: "invalid_google_state" });
    }

    const profile = await exchangeGoogleCodeForUser(code);
    await completeOAuthLogin(res, profile);
  } catch (error) {
    next(error);
  }
};

export const githubAuth = (req, res) => {
  res.redirect(buildGitHubAuthUrl());
};

export const githubCallback = async (req, res, next) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      return redirectToFrontend(res, { error: "missing_github_callback_data" });
    }

    const payload = jwt.verify(state, process.env.JWT_SECRET);
    if (payload.provider !== "github") {
      return redirectToFrontend(res, { error: "invalid_github_state" });
    }

    const profile = await exchangeGitHubCodeForUser(code);
    await completeOAuthLogin(res, profile);
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      clearAuthCookie(res);
      return res.status(401).json({ message: "Session expired" });
    }

    res.json({ user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
};

export const setUsername = async (req, res, next) => {
  try {
    const { username } = req.body;

    if (!USERNAME_REGEX.test(username || "")) {
      return res.status(400).json({
        message:
          "Username must be 3-24 characters and contain only letters, numbers, or underscores.",
      });
    }

    const existingUser = await User.findOne({
      username: username.toLowerCase(),
      _id: { $ne: req.userId },
    });

    if (existingUser) {
      return res.status(409).json({ message: "Username is already taken" });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { username: username.toLowerCase() },
      { new: true, runValidators: true },
    );

    res.json({
      message: "Username saved successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  clearAuthCookie(res);
  res.json({ message: "Logged out successfully" });
};
