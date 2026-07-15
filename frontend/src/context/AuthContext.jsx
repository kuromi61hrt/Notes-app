/**
 * AuthContext — manages authentication state across the entire app.
 *
 * Provides:
 *   - user: the logged-in user object (or null)
 *   - token: the JWT string (or null)
 *   - login(username, password)
 *   - register(username, email, password)
 *   - logout()
 *   - isLoading: true while checking stored token on mount
 */
import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [isLoading, setIsLoading] = useState(true);

  // On mount: if a token exists in localStorage, validate it by
  // fetching the user's notes (any authenticated endpoint works).
  // We could also add a dedicated GET /me endpoint, but this keeps it simple.
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      api
        .get("/notes")
        .then(() => {
          // Token is valid; extract user info from a stored context
          // In a real app you'd decode the JWT or call GET /me.
          // For simplicity we store basic info in localStorage too.
          const storedUser = localStorage.getItem("user");
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        })
        .catch(() => {
          // Token invalid — clean up
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setToken(null);
          setUser(null);
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  // ── Login ────────────────────────────────────────────────────────────
  const login = async (username, password) => {
    const response = await api.post("/login", { username, password });
    const { access_token } = response.data;

    // Store token and a simple user object
    localStorage.setItem("token", access_token);
    localStorage.setItem("user", JSON.stringify({ username }));
    setToken(access_token);
    setUser({ username });
  };

  // ── Register ─────────────────────────────────────────────────────────
  const register = async (username, email, password) => {
    await api.post("/register", { username, email, password });
    // After registration, log the user in automatically
    await login(username, password);
  };

  // ── Logout ───────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  const value = { user, token, isLoading, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access auth state from any component.
 * Usage: const { user, login, logout } = useAuth();
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
