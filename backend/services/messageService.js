import Chat from "../models/Chat.js";
import Message from "../models/Message.js";

const SENDER_FIELDS = "username email oauthProvider profilePic createdAt";

export const ensureChatMembership = (chatId, userId) =>
  Chat.findOne({ _id: chatId, participants: userId });

export const getMessagesForChat = (chatId) =>
  Message.find({ chatId })
    .populate("senderId", SENDER_FIELDS)
    .sort({ createdAt: 1 });

export const createMessageRecord = async ({ chatId, senderId, text }) => {
  const message = await Message.create({
    chatId,
    senderId,
    text: text.trim(),
  });

  await Chat.findByIdAndUpdate(chatId, { updatedAt: new Date() });

  return Message.findById(message._id).populate("senderId", SENDER_FIELDS);
};
