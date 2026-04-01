import { useEffect, useMemo, useRef, useState } from "react";
import { useSocket } from "../context/SocketContext";
import { formatMessageTime } from "../utils/date";

function ChatWindow({
  chat,
  currentUser,
  messages,
  messagesLoading,
  onlineUsers,
  onSendMessage,
}) {
  const { socket } = useSocket();
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [typingTimeoutId, setTypingTimeoutId] = useState(null);
  const bottomRef = useRef(null);

  const otherUser = useMemo(() => chat?.otherParticipant || null, [chat]);
  const isOnline = onlineUsers.includes(otherUser?._id);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!socket || !chat?._id) {
      return undefined;
    }

    socket.emit("join_chat", chat._id);

    const handleTypingStart = (payload) => {
      if (payload.chatId === chat._id && payload.userId !== currentUser._id) {
        setTypingUser(payload.username || "Someone");
      }
    };

    const handleTypingStop = (payload) => {
      if (payload.chatId === chat._id) {
        setTypingUser(null);
      }
    };

    socket.on("typing_start", handleTypingStart);
    socket.on("typing_stop", handleTypingStop);

    return () => {
      socket.off("typing_start", handleTypingStart);
      socket.off("typing_stop", handleTypingStop);
    };
  }, [chat?._id, currentUser._id, socket]);

  const notifyTyping = () => {
    if (!socket || !chat?._id) {
      return;
    }

    socket.emit("typing_start", { chatId: chat._id });

    if (typingTimeoutId) {
      clearTimeout(typingTimeoutId);
    }

    const timeoutId = window.setTimeout(() => {
      socket.emit("typing_stop", { chatId: chat._id });
    }, 1200);

    setTypingTimeoutId(timeoutId);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!draft.trim() || !chat?._id) {
      return;
    }

    setIsSending(true);
    const text = draft;
    setDraft("");

    try {
      await onSendMessage(chat._id, text);
      socket?.emit("typing_stop", { chatId: chat._id });
    } finally {
      setIsSending(false);
    }
  };

  if (!chat) {
    return (
      <section className="flex h-full items-center justify-center rounded-[2rem] border border-dashed border-white/10 bg-white/5 p-8 text-center">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-teal-300/80">
            Live Messaging
          </p>
          <h2 className="mt-4 text-3xl font-semibold text-white">
            Pick a chat to start talking
          </h2>
          <p className="mt-3 max-w-md text-sm text-slate-400">
            Search for a username from the sidebar, create a chat, and your messages
            will appear here in real time.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-full flex-col rounded-[2rem] border border-white/10 bg-slate-950/60 shadow-panel backdrop-blur">
      <header className="flex items-center justify-between gap-3 border-b border-white/10 px-6 py-5">
        <div className="flex items-center gap-4">
          <img
            src={
              otherUser?.profilePic ||
              `https://ui-avatars.com/api/?name=${otherUser?.username || "User"}`
            }
            alt={otherUser?.username || "User"}
            className="h-14 w-14 rounded-full object-cover"
          />
          <div>
            <h2 className="text-xl font-semibold text-white">
              {otherUser?.username || "Unknown user"}
            </h2>
            <p className="text-sm text-slate-400">
              {isOnline ? "Online now" : "Offline"}
            </p>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-6">
        {messagesLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-3xl bg-white/5"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwnMessage =
                message.senderId?._id === currentUser._id ||
                message.senderId === currentUser._id;

              return (
                <div
                  key={message._id}
                  className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[78%] rounded-[2rem] px-4 py-3 ${
                      isOwnMessage
                        ? "rounded-br-md bg-teal-500 text-white"
                        : "rounded-bl-md bg-white/10 text-slate-100"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words text-sm leading-6">
                      {message.text}
                    </p>
                    <p
                      className={`mt-2 text-xs ${
                        isOwnMessage ? "text-teal-50/80" : "text-slate-400"
                      }`}
                    >
                      {formatMessageTime(message.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}

            {typingUser ? (
              <p className="text-sm text-slate-400">{typingUser} is typing...</p>
            ) : null}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="border-t border-white/10 px-4 py-4 sm:px-6"
      >
        <div className="flex items-end gap-3 rounded-[2rem] border border-white/10 bg-white/5 p-3">
          <textarea
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              notifyTyping();
            }}
            rows={1}
            placeholder="Type your message..."
            className="max-h-36 min-h-[52px] flex-1 resize-none bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={isSending || !draft.trim()}
            className="rounded-full bg-teal-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Send
          </button>
        </div>
      </form>
    </section>
  );
}

export default ChatWindow;
