import { createContext, useContext, useMemo, useState } from "react";
import { api } from "../services/api.js";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const stored = sessionStorage.getItem("krikbuzz-user");
    return stored ? JSON.parse(stored) : null;
  } catch {
    sessionStorage.removeItem("krikbuzz-user");
    sessionStorage.removeItem("krikbuzz-token");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  async function authenticate(path, credentials) {
    const { data } = await api.post(`/auth/${path}`, credentials);
    if (!data?.token || !data?.user) {
      throw new Error("The server returned an unexpected sign-in response.");
    }
    sessionStorage.setItem("krikbuzz-token", data.token);
    sessionStorage.setItem("krikbuzz-user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }

  async function login(credentials) {
    return authenticate("login", credentials);
  }

  async function signup(details) {
    return authenticate("signup", details);
  }

  function logout() {
    sessionStorage.removeItem("krikbuzz-token");
    sessionStorage.removeItem("krikbuzz-user");
    setUser(null);
  }

  const value = useMemo(
    () => ({ user, login, signup, logout }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
