import User from "../models/User.js";
import {
  createDirectChat,
  getChatsForUser,
  getExistingDirectChat,
  serializeChat,
} from "../services/chatService.js";

export const getChats = async (req, res, next) => {
  try {
    const chats = await getChatsForUser(req.userId);
    res.json({ chats });
  } catch (error) {
    next(error);
  }
};

export const createChat = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    if (userId === req.userId) {
      return res.status(400).json({ message: "You cannot start a chat with yourself" });
    }

    const otherUser = await User.findById(userId);
    if (!otherUser) {
      return res.status(404).json({ message: "User not found" });
    }

    let chat = await getExistingDirectChat(req.userId, userId);

    if (!chat) {
      chat = await createDirectChat(req.userId, userId);
    }

    const serializedChat = await serializeChat(chat, req.userId);
    res.status(201).json({ chat: serializedChat });
  } catch (error) {
    next(error);
  }
};
