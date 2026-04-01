import cors from "cors";
import express from "express";
import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chat.js";
import messageRoutes from "./routes/message.js";
import userRoutes from "./routes/user.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";

export const createApp = (clientUrl) => {
  const app = express();

  app.use(
    cors({
      origin: clientUrl,
      credentials: true,
    }),
  );
  app.use(express.json());

  app.get("/", (req, res) => {
    res.json({
      message: "Realtime chat API is running",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/chats", chatRoutes);
  app.use("/api/messages", messageRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
