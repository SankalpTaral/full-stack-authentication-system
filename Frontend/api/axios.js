import axios from "axios";
import { clearTokens, getAccessToken, getRefreshToken, setNewAccessToken } from "../src/tokenStore.js";
import { redirectToLogin } from "./navigation.js";

export const api = axios.create({ baseURL: "http://localhost:4000" });

api.interceptors.request.use((config) => {
  const accessToken = getAccessToken();
  if (accessToken) {
    config.headers.authorization = `Bearer ${accessToken}`;
  }

  return config;
});

const refresh = axios.create({ baseURL: "http://localhost:4000" });


api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
      return Promise.reject(new Error("Refresh token is missing"));
    }

    try {
      const response = await refresh.post("/auth/refresh", { refreshToken });
      const newAccessToken = response.data.newAccessToken;
      setNewAccessToken(newAccessToken);

      originalRequest.headers.authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
        clearTokens();
        redirectToLogin();
         return Promise.reject(refreshError);
    }
  },
);
