import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, loadToken, saveToken, setUnauthorizedHandler } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    saveToken(null);
    setUser(null);
  }, []);

  // Restore the session from a saved token when the app opens.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    loadToken()
      .then(token => token && api.me().then(data => setUser(data.user)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [logout]);

  const startSession = async ({ token, user: nextUser }) => {
    await saveToken(token);
    setUser(nextUser);
  };

  const login = async values => startSession(await api.login(values));
  const signup = async values => startSession(await api.signup(values));

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
