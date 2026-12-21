import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'sharespace_user';

const AuthContext = createContext(null);

function normalizeUser(raw) {
  if (!raw) return null;
  const userId = raw.userId ?? raw.id;
  return {
    ...raw,
    id: userId,
    userId,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? normalizeUser(JSON.parse(saved)) : null;
    } catch {
      return null;
    }
  });

  const login = (userData) => {
    const normalized = normalizeUser(userData);
    setUser(normalized);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  };

  const updateUser = (updatedData) => {
    setUser((prev) => {
      const merged = normalizeUser({ ...(prev || {}), ...updatedData });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      return merged;
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, login, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
