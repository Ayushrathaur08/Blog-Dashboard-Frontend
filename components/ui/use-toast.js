"use client";
import * as React from "react";
import { create } from "zustand";

// Minimal toast store and hook for JS projects. Adjust to your existing UI if needed.
const useToastStore = create((set) => ({
  toasts: [],
  add: (toast) => set((s) => ({ toasts: [...s.toasts, { id: Date.now(), ...toast }] })),
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  clear: () => set({ toasts: [] }),
}));

export function useToast() {
  const { add } = useToastStore();
  return {
    toast: add,
  };
}

export function useToasts() {
  return useToastStore((s) => s.toasts);
}
