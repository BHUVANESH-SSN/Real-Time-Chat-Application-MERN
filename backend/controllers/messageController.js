import {
  createMessageRecord,
  ensureChatMembership,
  getMessagesForChat,
} from "../services/messageService.js";

export const getMessages = async (req, res, next) => {
  try {
    const { chatId } = req.params;
    const chat = await ensureChatMembership(chatId, req.userId);

    if (!chat) {
      return res.status(403).json({ message: "You do not have access to this chat" });
    }

    const messages = await getMessagesForChat(chatId);
    res.json({ messages });
  } catch (error) {
    next(error);
  }
};

export const createMessage = async (req, res, next) => {
  try {
    const { chatId, text } = req.body;

    if (!chatId || !text?.trim()) {
      return res.status(400).json({ message: "chatId and text are required" });
    }

    const chat = await ensureChatMembership(chatId, req.userId);
    if (!chat) {
      return res.status(403).json({ message: "You do not have access to this chat" });
    }

    const message = await createMessageRecord({
      chatId,
      senderId: req.userId,
      text,
    });

    res.status(201).json({ message });
  } catch (error) {
    next(error);
  }
};
