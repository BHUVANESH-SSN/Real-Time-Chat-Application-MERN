import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (!user) {
      socket?.disconnect();
      setSocket(null);
      setOnlineUsers([]);
      return undefined;
    }

    const socketInstance = io(API_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socketInstance.on("online_users", (users) => {
      setOnlineUsers(users);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [user]);

  const value = useMemo(
    () => ({
      socket,
      onlineUsers,
    }),
    [onlineUsers, socket],
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);
