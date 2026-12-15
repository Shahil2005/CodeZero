import { useState, useEffect } from 'react';
import { TOKEN_KEY } from '../services/api';
import { registerRequest, loginRequest, meRequest } from '../services/authApi';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    meRequest()
      .then((res) => setUser(res.data.data.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  function persist(token, nextUser) {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(nextUser);
  }

  async function login(credentials) {
    const res = await loginRequest(credentials);
    persist(res.data.data.token, res.data.data.user);
    return res.data.data.user;
  }

  async function register(payload) {
    const res = await registerRequest(payload);
    persist(res.data.data.token, res.data.data.user);
    return res.data.data.user;
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  const value = { user, loading, login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
