"use client";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/axios";
import React from "react";

export default function Navbar({ onToggleTheme }) {
  const { user, clearSession, accessToken } = useAuthStore();

  const doLogout = async () => {
    try {
      if (accessToken) {
        await api.post("/api/auth/logout");
      }
    } catch (e) {
      // ignore
    }
    clearSession();
    window.location.href = "/login";
  };

  return (
    <header className="flex items-center justify-between border-b px-4 py-3 bg-white/50 dark:bg-zinc-950/50">
      <div className="font-semibold">Content App</div>
      <div className="flex items-center gap-3">
        <button onClick={onToggleTheme} className="rounded border px-3 py-1">
          Theme
        </button>
        <div className="text-sm">{user?.name}</div>
        <button onClick={doLogout} className="rounded bg-red-500 text-white px-3 py-1">
          Logout
        </button>
      </div>
    </header>
  );
}
