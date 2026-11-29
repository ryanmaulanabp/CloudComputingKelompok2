import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getStoredUserId, setStoredUserId } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [healthInfo, setHealthInfo] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const syncActiveUser = useCallback((userList, preferredId) => {
    if (!userList || userList.length === 0) {
      setActiveUser(null);
      setStoredUserId("");
      return null;
    }
    const found =
      userList.find((u) => u.id === preferredId) ||
      userList.find((u) => u.role === "mahasiswa") ||
      userList[0];
    setActiveUser(found);
    setStoredUserId(found.id);
    return found;
  }, []);

  const refreshUsers = useCallback(
    async (overrideUserId) => {
      const list = await api.listUsers();
      setUsers(list);
      const targetId = overrideUserId || getStoredUserId();
      syncActiveUser(list, targetId);
      return list;
    },
    [syncActiveUser]
  );

  const refreshHealth = useCallback(async () => {
    try {
      const health = await api.getHealth();
      setHealthInfo(health);
      return health;
    } catch {
      setHealthInfo(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoadingAuth(true);
      try {
        const [list, health] = await Promise.all([
          api.listUsers(),
          api.getHealth().catch(() => null),
        ]);
        if (!mounted) return;
        setUsers(list);
        setHealthInfo(health);
        syncActiveUser(list, getStoredUserId());
      } catch {
        if (!mounted) return;
        setUsers([]);
        setActiveUser(null);
      } finally {
        if (mounted) setLoadingAuth(false);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [syncActiveUser]);

  const switchUser = useCallback(async ({ user_id, nim_nip }) => {
    const user = await api.switchUser({ user_id, nim_nip });
    setStoredUserId(user.id);
    setActiveUser(user);
    return user;
  }, []);

  const value = {
    users,
    activeUser,
    isAsisten: activeUser?.role === "asisten",
    healthInfo,
    loadingAuth,
    refreshUsers,
    refreshHealth,
    switchUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }
  return ctx;
}
