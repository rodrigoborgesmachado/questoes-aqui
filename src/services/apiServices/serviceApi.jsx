import axios from "axios";
import { toast } from "react-toastify";
import getCurrentEnvConfig from "../../config/envConfig";
import Config from "../../config/storageConfiguration";
import storageService from "../storageService";
import { buildProjectTokenHeaders, isPublicQuestoesRequest, PROJECT_TOKEN } from "./projectToken";

const apiUrl = getCurrentEnvConfig();

const api = axios.create({
  baseURL: apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

const getToken = () => {
  return storageService.getItem(Config["TOKEN"]);
};

api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    Object.assign(config.headers, buildProjectTokenHeaders(config.url, import.meta.env.VITE_PROJECT_TOKEN || PROJECT_TOKEN));
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isTokenRequest = error.config?.url?.includes("/Token");

    if (error.response?.status === 401 && !isTokenRequest && !isPublicQuestoesRequest(error.config?.url) && getToken()) {
      Object.values(Config).forEach((key) => storageService.removeItem(key));
      window.dispatchEvent(new Event("unauthorized"));
    }

    if (error.response?.status === 500 && error.response.data?.message) {
      toast.error(error.response.data.message, { toastId: "erro-servidor" });
    }

    return Promise.reject(error);
  }
);

window.addEventListener("unauthorized", () => {
  window.location.href = "/entrar?reason=session-expired";
});

export default api;
