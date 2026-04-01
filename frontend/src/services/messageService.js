import api from "./api";

export const fetchMessages = async (chatId) => {
  const { data } = await api.get(`/api/messages/${chatId}`);
  return data;
};
