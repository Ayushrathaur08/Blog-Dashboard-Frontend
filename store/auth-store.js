import { create } from "zustand";

const accessTokenKey = "cd_access_token";

export const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  remember: false,
  setRemember: (remember) => set({ remember }),
  setSession: ({ user, accessToken, remember }) => {
    if (remember) localStorage.setItem(accessTokenKey, accessToken);
    else localStorage.removeItem(accessTokenKey);
    // Development helper: print access token to browser console so it can be copied for Postman
    // This is only logged in non-production to avoid leaking tokens in production
    try {
      if (
        typeof window !== "undefined" &&
        process.env.NODE_ENV !== "production"
      ) {
        // eslint-disable-next-line no-console
        console.log("[DEV] accessToken:", accessToken);
      }
    } catch (e) {
      // ignore in environments without process or window
    }
    set({ user, accessToken, remember });
  },
  loadPersisted: () => {
    const token = localStorage.getItem(accessTokenKey);
    if (token) set({ accessToken: token, remember: true });
  },
  clearSession: () => {
    localStorage.removeItem(accessTokenKey);
    set({ user: null, accessToken: null, remember: false });
  },
}));
