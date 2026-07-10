/**
 * Auth context — client-side mock auth with RBAC.
 * Real production: replace with JWT + refresh token + bcrypt via server functions.
 * Roles: ADMIN, DOCTOR, NURSE, RECEPTIONIST.
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { db, mutate, uid, iso, type Role, type User } from "./mock-db";

type Session = { user: User } | null;
type Ctx = {
  session: Session;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (name: string, email: string, password: string, role: Role) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  hasRole: (r: Role | Role[]) => boolean;
};
const AuthCtx = createContext<Ctx | null>(null);
const KEY = "medicore.session";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(null);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
      if (raw) setSession(JSON.parse(raw));
    } catch { /* noop */ }
  }, []);

  const persist = (s: Session) => {
    setSession(s);
    if (typeof window !== "undefined") {
      if (s) localStorage.setItem(KEY, JSON.stringify(s));
      else localStorage.removeItem(KEY);
    }
  };

  const login: Ctx["login"] = async (email, password) => {
    const u = db().users.find((x) => x.email.toLowerCase() === email.toLowerCase());
    if (!u) return { ok: false, error: "User not found" };
    if (u.passwordHash !== password) return { ok: false, error: "Invalid password" };
    mutate((d) => d.audits.unshift({ id: uid(), userId: u.id, action: "LOGIN", entity: "auth", timestamp: iso() }));
    persist({ user: u });
    return { ok: true };
  };

  const register: Ctx["register"] = async (name, email, password, role) => {
    if (db().users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: "Email already in use" };
    }
    const user: User = { id: uid(), name, email, role, passwordHash: password };
    mutate((d) => {
      d.users.push(user);
      d.audits.unshift({ id: uid(), userId: user.id, action: "REGISTER", entity: "auth", timestamp: iso() });
    });
    persist({ user });
    return { ok: true };
  };

  const logout = useCallback(() => {
    if (session) mutate((d) => d.audits.unshift({ id: uid(), userId: session.user.id, action: "LOGOUT", entity: "auth", timestamp: iso() }));
    persist(null);
  }, [session]);

  const hasRole = useCallback(
    (r: Role | Role[]) => {
      if (!session) return false;
      const arr = Array.isArray(r) ? r : [r];
      return arr.includes(session.user.role);
    },
    [session],
  );

  return <AuthCtx.Provider value={{ session, login, register, logout, hasRole }}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
