"use client";
import { createContext, useContext } from "react";
import { useSession } from "@/hooks/useSession";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { user, session, isPending, refresh } = useSession();
  return (
    <AuthContext.Provider value={{ user, session, isPending, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
