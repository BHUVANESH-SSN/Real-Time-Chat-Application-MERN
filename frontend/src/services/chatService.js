import api from "./api";

export const fetchChats = async () => {
  const { data } = await api.get("/api/chats");
  return data;
};

export const createChat = async (userId) => {
  const { data } = await api.post("/api/chats/create", { userId });
  return data;
};
