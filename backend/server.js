import dotenv from "dotenv";
import http from "http";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { initializeSocket } from "./sockets/index.js";

dotenv.config();

const CLIENT_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const PORT = process.env.PORT || 5000;
const app = createApp(CLIENT_URL);
const server = http.createServer(app);

initializeSocket(server, CLIENT_URL);

connectDatabase()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
