import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'sharespace_user';

const AuthContext = createContext(null);

function normalizeAuthData(raw) {
  if (!raw) return null;

  // Support AuthResponse shape { accessToken, tokenType, expiresIn, user }
  // as well as a previously stored flat user object.
  const userObj = raw.user ? raw.user : raw;
  const userId = userObj.userId ?? userObj.id;
  const token = raw.accessToken ?? raw.token ?? userObj.token ?? null;

  if (!userId) return null;

  return {
    ...userObj,
    id: userId,
    userId,
    token,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? normalizeAuthData(JSON.parse(saved)) : null;
    } catch {
      return null;
    }
  });

  const login = (authResponse) => {
    const normalized = normalizeAuthData(authResponse);
    setUser(normalized);
    if (normalized) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    }
  };

  const updateUser = (updatedData) => {
    setUser((prev) => {
      const merged = normalizeAuthData({
        ...(prev || {}),
        ...updatedData,
        token: prev?.token ?? updatedData?.token ?? null,
      });
      if (merged) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }
      return merged;
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, token: user?.token ?? null, login, updateUser, logout }}>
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
