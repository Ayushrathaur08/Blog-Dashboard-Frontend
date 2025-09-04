"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/axios";

export default function RequireAuth({ children }) {
  const router = useRouter();
  const store = useAuthStore();
  const [status, setStatus] = React.useState("checking");

  React.useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      try {
        const res = await api.post("/api/auth/refresh");
        if (!res?.data?.accessToken) {
          if (!cancelled) {
            setStatus("redirecting");
            router.replace("/login");
          }
          return;
        }
        const data = res.data;
        if (data.accessToken) {
          store.setSession({
            user: data.user ?? store.user,
            accessToken: data.accessToken,
            remember: store.remember,
          });
        }
        if (!cancelled) setStatus("ok");
      } catch (err) {
        if (!cancelled) {
          setStatus("redirecting");
          router.replace("/login");
        }
      }
    }

    checkSession();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (status === "checking") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        Checking session...
      </div>
    );
  }

  if (status === "redirecting") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        Redirecting to login...
      </div>
    );
  }

  return <>{children}</>;
}
