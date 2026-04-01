import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ChatSidebar from "../components/ChatSidebar";
import ChatWindow from "../components/ChatWindow";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import useDebounce from "../hooks/useDebounce";
import { createChat, fetchChats } from "../services/chatService";
import { fetchMessages } from "../services/messageService";
import { searchUsers } from "../services/userService";

function ChatPage() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { socket, onlineUsers } = useSocket();

  const [chats, setChats] = useState([]);
  const [isLoadingChats, setIsLoadingChats] = useState(true);
  const [messages, setMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const debouncedSearch = useDebounce(searchValue);
  const selectedChat = useMemo(
    () => chats.find((chat) => chat._id === chatId) || null,
    [chatId, chats],
  );

  const loadChats = async () => {
    setIsLoadingChats(true);
    try {
      const data = await fetchChats();
      setChats(data.chats);
    } finally {
      setIsLoadingChats(false);
    }
  };

  useEffect(() => {
    loadChats();
  }, []);

  useEffect(() => {
    const loadSearchResults = async () => {
      if (!debouncedSearch.trim()) {
        setSearchResults([]);
        return;
      }

      const data = await searchUsers(debouncedSearch);
      setSearchResults(data.users);
    };

    loadSearchResults();
  }, [debouncedSearch]);

  useEffect(() => {
    const loadChatMessages = async () => {
      if (!chatId) {
        setMessages([]);
        return;
      }

      setIsLoadingMessages(true);
      try {
        const data = await fetchMessages(chatId);
        setMessages(data.messages);
      } finally {
        setIsLoadingMessages(false);
      }
    };

    loadChatMessages();
  }, [chatId]);

  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const handleIncomingMessage = (message) => {
      if (message.chatId === chatId) {
        setMessages((currentMessages) => [...currentMessages, message]);
      }

      loadChats();
    };

    const handleChatUpdated = () => {
      loadChats();
    };

    socket.on("receive_message", handleIncomingMessage);
    socket.on("chat_updated", handleChatUpdated);

    return () => {
      socket.off("receive_message", handleIncomingMessage);
      socket.off("chat_updated", handleChatUpdated);
    };
  }, [chatId, socket]);

  const handleCreateChat = async (userId) => {
    const data = await createChat(userId);
    setSearchValue("");
    setSearchResults([]);
    await loadChats();
    navigate(`/chats/${data.chat._id}`);
  };

  const handleSendMessage = async (activeChatId, text) =>
    new Promise((resolve, reject) => {
      if (!socket) {
        reject(new Error("Socket not connected"));
        return;
      }

      socket.emit("send_message", { chatId: activeChatId, text }, (response) => {
        if (!response?.success) {
          reject(new Error(response?.message || "Failed to send message"));
          return;
        }

        setMessages((currentMessages) => [...currentMessages, response.message]);
        loadChats();
        resolve(response.message);
      });
    });

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="min-h-screen bg-mesh-glow px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/70 shadow-panel backdrop-blur xl:grid-cols-[360px_1fr]">
        <ChatSidebar
          chats={chats}
          currentUser={user}
          isLoading={isLoadingChats}
          onlineUsers={onlineUsers}
          searchResults={searchResults}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          onCreateChat={handleCreateChat}
          onLogout={handleLogout}
        />

        <div className="min-h-[60vh] p-4 sm:p-6">
          <ChatWindow
            chat={selectedChat}
            currentUser={user}
            messages={messages}
            messagesLoading={isLoadingMessages}
            onlineUsers={onlineUsers}
            onSendMessage={handleSendMessage}
          />
        </div>
      </div>
    </main>
  );
}

export default ChatPage;
