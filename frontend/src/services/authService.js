import api from "./api";

export const fetchCurrentUser = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};

export const saveUsername = async (username) => {
  const { data } = await api.post("/auth/username", { username });
  return data;
};

export const logoutUser = async () => {
  const { data } = await api.post("/auth/logout");
  return data;
};
