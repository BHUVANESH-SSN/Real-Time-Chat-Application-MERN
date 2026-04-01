import Chat from "../models/Chat.js";
import Message from "../models/Message.js";
import { sanitizeUser } from "../utils/auth.js";

const PARTICIPANT_FIELDS = "username email oauthProvider profilePic createdAt";

export const serializeChat = async (chat, currentUserId) => {
  const latestMessage = await Message.findOne({ chatId: chat._id })
    .sort({ createdAt: -1 })
    .select("text senderId createdAt");

  return {
    _id: chat._id,
    participants: chat.participants.map((participant) => sanitizeUser(participant)),
    otherParticipant:
      chat.participants.find(
        (participant) => participant._id.toString() !== currentUserId.toString(),
      ) || null,
    latestMessage,
    createdAt: chat.createdAt,
    updatedAt: chat.updatedAt,
  };
};

export const getChatsForUser = async (userId) => {
  const chats = await Chat.find({ participants: userId })
    .populate("participants", PARTICIPANT_FIELDS)
    .sort({ updatedAt: -1 });

  return Promise.all(chats.map((chat) => serializeChat(chat, userId)));
};

export const getExistingDirectChat = (currentUserId, otherUserId) =>
  Chat.findOne({
    participants: { $all: [currentUserId, otherUserId] },
    $expr: { $eq: [{ $size: "$participants" }, 2] },
  }).populate("participants", PARTICIPANT_FIELDS);

export const createDirectChat = async (currentUserId, otherUserId) => {
  const chat = await Chat.create({
    participants: [currentUserId, otherUserId],
  });

  return chat.populate("participants", PARTICIPANT_FIELDS);
};
