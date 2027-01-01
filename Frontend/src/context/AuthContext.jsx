import { createContext, useContext, useEffect, useState } from "react";
import { api, tokens } from "../services/api";

const AuthContext = createContext(null);
const withName = (u) => ({ ...u, fullName: `${u.first_name} ${u.last_name}` });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    localStorage.removeItem("gph.users"); // old demo data held plain-text passwords
    localStorage.removeItem("gph.session");
    const load = tokens.refresh ? api.get("/accounts/profile/", { auth: true }) : Promise.resolve(null);
    load.then((u) => u && setUser(withName(u))).catch(() => {}).finally(() => setReady(true));
  }, []);

  const signIn = (data) => {
    tokens.set(data.tokens);
    setUser(withName(data.user));
  };

  const login = async (identifier, password) =>
    signIn(await api.post("/accounts/login/", { email: identifier, password }));

  const register = async ({ fullName, email, phone, password, confirm }) => {
    const [first_name, ...rest] = fullName.trim().split(/\s+/);
    if (!rest.length) throw new Error("Enter your first and last name.");
    signIn(await api.post("/accounts/register/", {
      first_name, last_name: rest.join(" "), email, phone, password,
      password2: confirm, terms_and_conditions: true,
    }));
  };

  const logout = () => {
    if (tokens.refresh) api.post("/accounts/logout/", { refresh: tokens.refresh }, { auth: true }).catch(() => {});
    tokens.clear();
    setUser(null);
  };

  const reloadUser = async () => {
    if (tokens.refresh) setUser(withName(await api.get("/accounts/profile/", { auth: true })));
  };

  return <AuthContext.Provider value={{ user, ready, login, register, logout, reloadUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
