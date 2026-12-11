import { createContext, useContext, useEffect, useState } from "react";
import { getAuthToken, getCurrentUser, login as apiLogin, registerCitizen, setAuthToken } from "../services/api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(Boolean(getAuthToken()));

  useEffect(() => {
    if (!getAuthToken()) { setCheckingSession(false); return; }
    let active = true;
    getCurrentUser()
      .then((currentUser) => { if (active) setUser(currentUser); })
      .catch(() => { setAuthToken(null); if (active) setUser(null); })
      .finally(() => { if (active) setCheckingSession(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const clearExpiredSession = () => { setAuthToken(null); setUser(null); };
    window.addEventListener("aqualink:unauthorized", clearExpiredSession);
    return () => window.removeEventListener("aqualink:unauthorized", clearExpiredSession);
  }, []);

  const acceptSession = ({ usuario, token }) => {
    if (!usuario || !token) throw new Error("El backend no devolvió una sesión válida.");
    setAuthToken(token);
    setUser(usuario);
    return usuario;
  };
  const signIn = async (correo, password) => acceptSession(await apiLogin(correo, password));
  const signUp = async (nombre, correo, password) => acceptSession(await registerCitizen(nombre, correo, password));
  const signOut = () => { setAuthToken(null); setUser(null); };

  return <AuthContext.Provider value={{ user, checkingSession, signIn, signUp, signOut }}>{children}</AuthContext.Provider>;
}
