import { Server } from "socket.io";
import Chat from "../models/Chat.js";
import User from "../models/User.js";
import { getTokenFromRequest } from "../middleware/authMiddleware.js";
import jwt from "jsonwebtoken";
import {
  createMessageRecord,
  ensureChatMembership,
} from "../services/messageService.js";

const onlineUsers = new Map();

const emitOnlineUsers = (io) => {
  io.emit("online_users", Array.from(onlineUsers.keys()));
};

const addSocketForUser = (userId, socketId) => {
  const sockets = onlineUsers.get(userId) || new Set();
  sockets.add(socketId);
  onlineUsers.set(userId, sockets);
};

const removeSocketForUser = (userId, socketId) => {
  const sockets = onlineUsers.get(userId);

  if (!sockets) {
    return;
  }

  sockets.delete(socketId);

  if (sockets.size === 0) {
    onlineUsers.delete(userId);
  }
};

export const initializeSocket = (server, clientUrl) => {
  const io = new Server(server, {
    cors: {
      origin: clientUrl,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = getTokenFromRequest({ headers: socket.handshake.headers });

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.userId).select(
        "username email oauthProvider profilePic createdAt",
      );

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Invalid socket session"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();

    addSocketForUser(userId, socket.id);
    socket.join(`user:${userId}`);
    emitOnlineUsers(io);

    Chat.find({ participants: userId })
      .select("_id")
      .then((chats) => {
        chats.forEach((chat) => socket.join(chat._id.toString()));
      })
      .catch(() => {
        socket.emit("socket_error", {
          message: "Could not sync existing chat rooms",
        });
      });

    socket.on("join_chat", async (chatId) => {
      const chat = await ensureChatMembership(chatId, userId);
      if (!chat) {
        socket.emit("socket_error", { message: "Chat access denied" });
        return;
      }

      socket.join(chatId);
    });

    socket.on("send_message", async (payload, callback) => {
      try {
        const { chatId, text } = payload || {};

        if (!chatId || !text?.trim()) {
          callback?.({ success: false, message: "chatId and text are required" });
          return;
        }

        const chat = await ensureChatMembership(chatId, userId);
        if (!chat) {
          callback?.({ success: false, message: "Chat access denied" });
          return;
        }

        const message = await createMessageRecord({
          chatId,
          senderId: userId,
          text,
        });

        socket.to(chatId).emit("receive_message", message);
        chat.participants.forEach((participantId) => {
          io.to(`user:${participantId.toString()}`).emit("chat_updated", {
            chatId,
            message,
          });
        });

        callback?.({ success: true, message });
      } catch (error) {
        callback?.({ success: false, message: error.message });
      }
    });

    socket.on("typing_start", async ({ chatId }) => {
      const chat = await ensureChatMembership(chatId, userId);
      if (chat) {
        socket.to(chatId).emit("typing_start", {
          chatId,
          userId,
          username: socket.user.username,
        });
      }
    });

    socket.on("typing_stop", async ({ chatId }) => {
      const chat = await ensureChatMembership(chatId, userId);
      if (chat) {
        socket.to(chatId).emit("typing_stop", {
          chatId,
          userId,
        });
      }
    });

    socket.on("disconnect", () => {
      removeSocketForUser(userId, socket.id);
      emitOnlineUsers(io);
    });
  });

  return io;
};
