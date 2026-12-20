import { api } from "../utils/api.js";

export const loginUser = (credentials) =>
  api({ url: "/auth/login", method: "POST", data: credentials });

export const registerUser = (payload) =>
  api({ url: "/auth/register", method: "POST", data: payload });
