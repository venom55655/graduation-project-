"use client";

import * as React from "react";
import { isAuthedClient, loginClient, logoutClient } from "@/lib/auth";

export function useAuth() {
  const [isAuthed, setIsAuthed] = React.useState(isAuthedClient());


  React.useEffect(() => {
    setIsAuthed(isAuthedClient());

    const onStorage = () => setIsAuthed(isAuthedClient());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = React.useCallback(async (email: string, password: string) => {
    console.log('useAuth.login triggered:', email);
    await loginClient(email, password);
    setIsAuthed(true);
  }, []);

  const logout = React.useCallback(() => {
    logoutClient();
    setIsAuthed(false);
  }, []);

  return { isAuthed, login, logout };
}
