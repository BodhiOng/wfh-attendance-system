/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest, TOKEN_KEY } from "../lib/api.ts";
import type { User } from "../types.ts";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const expire = () => {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      navigate("/login");
    };
    window.addEventListener("auth:expired", expire);
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return () => window.removeEventListener("auth:expired", expire);
    }
    apiRequest<User>("/auth/me")
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
    return () => window.removeEventListener("auth:expired", expire);
  }, [navigate]);

  return {
    user,
    loading,
    login: (next: User) => setUser(next),
    logout: () => {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      navigate("/login");
    },
  };
}
