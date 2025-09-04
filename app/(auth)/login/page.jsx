"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import api from "../../../lib/axios";
import { useAuthStore } from "../../../store/auth-store";
import PasswordStrength from "../../../components/PasswordStrength";

const schema = yup.object({
  email: yup.string().email().required(),
  password: yup.string().min(8).required(),
  remember: yup.boolean(),
});

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    watch,
  } = useForm({ resolver: yupResolver(schema) });

  const [loading, setLoading] = useState(false);
  const { setSession, loadPersisted } = useAuthStore();
  const password = watch("password") || "";

  useEffect(() => {
    loadPersisted();
    const savedEmail = localStorage.getItem("rememberEmail");
    const savedPassword = localStorage.getItem("rememberPassword");
    const savedRemember = localStorage.getItem("rememberMe") === "true";
    if (savedEmail) setValue("email", savedEmail);
    if (savedPassword) setValue("password", savedPassword);
    if (savedRemember) setValue("remember", true);
  }, [loadPersisted, setValue]);

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/login", {
        email: values.email,
        password: values.password,
      });
      if (values.remember) {
        localStorage.setItem("rememberEmail", values.email);
        localStorage.setItem("rememberPassword", values.password);
        localStorage.setItem("rememberMe", "true");
      } else {
        localStorage.removeItem("rememberEmail");
        localStorage.removeItem("rememberPassword");
        localStorage.removeItem("rememberMe");
      }
      setSession({
        user: data.user,
        accessToken: data.accessToken,
        remember: !!values.remember,
      });
      window.location.href = "/dashboard";
    } catch (e) {
      alert(e.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-2xl font-semibold text-balance">Welcome back</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input className="w-full rounded border p-2 bg-white/70 dark:bg-zinc-900" {...register("email")} />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              className="w-full rounded border p-2 bg-white/70 dark:bg-zinc-900"
              {...register("password")}
            />
            <PasswordStrength password={password} />
            {errors.password && (
              <p className="text-sm text-red-500">{errors.password.message}</p>
            )}
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" {...register("remember")} /> Remember me
          </label>
          <button disabled={loading} className="w-full rounded bg-blue-600 text-white py-2 hover:bg-blue-700">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <p className="text-sm">
          No account?{" "}
          <Link className="underline" href="/register">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}
