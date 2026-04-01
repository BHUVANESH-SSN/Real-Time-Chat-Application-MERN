import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { formatChatTime } from "../utils/date";

function ChatSidebar({
  chats,
  currentUser,
  isLoading,
  onlineUsers,
  searchResults,
  searchValue,
  onSearchChange,
  onCreateChat,
  onLogout,
}) {
  const location = useLocation();
  const selectedChatId = useMemo(
    () => location.pathname.split("/")[2] || null,
    [location.pathname],
  );

  return (
    <aside className="flex h-full w-full max-w-full flex-col border-r border-white/10 bg-slate-950/60 backdrop-blur xl:max-w-sm">
      <div className="border-b border-white/10 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-teal-300/80">
              PulseChat
            </p>
            <h1 className="mt-2 text-2xl font-semibold text-white">
              {currentUser.username || "Choose a username"}
            </h1>
            <p className="mt-1 text-sm text-slate-400">{currentUser.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:border-teal-400 hover:text-white"
          >
            Logout
          </button>
        </div>

        <div className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-3">
          <input
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search users by username"
            className="w-full rounded-2xl border border-transparent bg-slate-900/90 px-4 py-3 text-sm text-white outline-none transition focus:border-teal-400"
          />

          {searchValue ? (
            <div className="mt-3 space-y-2">
              {searchResults.length === 0 ? (
                <p className="rounded-2xl bg-slate-900/70 px-4 py-3 text-sm text-slate-400">
                  No users found.
                </p>
              ) : (
                searchResults.map((user) => (
                  <button
                    key={user._id}
                    type="button"
                    onClick={() => onCreateChat(user._id)}
                    className="flex w-full items-center gap-3 rounded-2xl bg-slate-900/80 px-4 py-3 text-left transition hover:bg-slate-800"
                  >
                    <img
                      src={user.profilePic || `https://ui-avatars.com/api/?name=${user.username}`}
                      alt={user.username}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-medium text-white">{user.username}</p>
                      <p className="text-xs text-slate-400">{user.email}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="mb-3 flex items-center justify-between px-2">
          <h2 className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-400">
            Recent Chats
          </h2>
          <span className="text-xs text-slate-500">{chats.length}</span>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-20 animate-pulse rounded-3xl bg-white/5"
              />
            ))}
          </div>
        ) : chats.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-5 text-sm text-slate-400">
            Search for another user to start your first conversation.
          </div>
        ) : (
          <div className="space-y-2">
            {chats.map((chat) => {
              const otherUser = chat.otherParticipant;
              const isOnline = onlineUsers.includes(otherUser?._id);
              const isActive = selectedChatId === chat._id;

              return (
                <Link
                  key={chat._id}
                  to={`/chats/${chat._id}`}
                  className={`block rounded-3xl border px-4 py-4 transition ${
                    isActive
                      ? "border-teal-400/60 bg-teal-400/10"
                      : "border-transparent bg-white/5 hover:border-white/10 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="relative">
                      <img
                        src={
                          otherUser?.profilePic ||
                          `https://ui-avatars.com/api/?name=${otherUser?.username || "User"}`
                        }
                        alt={otherUser?.username || "User"}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                      <span
                        className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-slate-950 ${
                          isOnline ? "bg-emerald-400" : "bg-slate-500"
                        }`}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate font-semibold text-white">
                          {otherUser?.username || "Unknown user"}
                        </p>
                        <span className="shrink-0 text-xs text-slate-400">
                          {chat.latestMessage?.createdAt
                            ? formatChatTime(chat.latestMessage.createdAt)
                            : ""}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm text-slate-400">
                        {chat.latestMessage?.text || "No messages yet"}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}

export default ChatSidebar;
