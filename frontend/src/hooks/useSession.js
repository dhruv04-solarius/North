"use client";
import { useState, useEffect, useCallback } from "react";
import { getSession } from "@/lib/auth-client";

export function useSession() {
  const [state, setState] = useState({ user: null, session: null, isPending: true });

  const refresh = useCallback(async () => {
    setState((s) => ({ ...s, isPending: true }));
    const data = await getSession();
    setState({ user: data?.user ?? null, session: data?.session ?? null, isPending: false });
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  return { ...state, refresh };
}
