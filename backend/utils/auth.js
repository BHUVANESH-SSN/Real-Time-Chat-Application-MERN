import jwt from "jsonwebtoken";

const isProduction = process.env.NODE_ENV === "production";

export const signAuthToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

export const setAuthCookie = (res, token) => {
  res.cookie?.("token", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  if (!res.cookie) {
    res.setHeader(
      "Set-Cookie",
      `token=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${7 * 24 * 60 * 60}; SameSite=${
        isProduction ? "None" : "Lax"
      }${isProduction ? "; Secure" : ""}`,
    );
  }
};

export const clearAuthCookie = (res) => {
  res.setHeader(
    "Set-Cookie",
    `token=; HttpOnly; Path=/; Max-Age=0; SameSite=${isProduction ? "None" : "Lax"}${
      isProduction ? "; Secure" : ""
    }`,
  );
};

export const sanitizeUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  oauthProvider: user.oauthProvider,
  profilePic: user.profilePic,
  createdAt: user.createdAt,
});

export const getFrontendAppUrl = () =>
  process.env.FRONTEND_URL || "http://localhost:5173";
