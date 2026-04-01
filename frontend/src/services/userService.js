import api from "./api";

export const searchUsers = async (query) => {
  const { data } = await api.get("/api/users/search", {
    params: { query },
  });
  return data;
};
