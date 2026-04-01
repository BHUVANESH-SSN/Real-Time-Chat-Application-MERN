import User from "../models/User.js";
import { sanitizeUser } from "../utils/auth.js";

export const searchUsers = async (req, res, next) => {
  try {
    const query = (req.query.query || "").trim().toLowerCase();

    if (!query) {
      return res.json({ users: [] });
    }

    const users = await User.find({
      _id: { $ne: req.userId },
      username: { $regex: query, $options: "i" },
    })
      .select("username email oauthProvider profilePic createdAt")
      .limit(10)
      .sort({ username: 1 });

    res.json({ users: users.map((user) => sanitizeUser(user)) });
  } catch (error) {
    next(error);
  }
};
