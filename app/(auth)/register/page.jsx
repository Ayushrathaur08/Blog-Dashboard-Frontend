"use client"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from "yup"
import api from "../../../lib/axios"
import PasswordStrength from "../../../components/PasswordStrength"
import { useState } from "react"

const schema = yup.object({
  name: yup.string().min(2).required(),
  email: yup.string().email().required(),
  password: yup.string().min(8).required(),
})

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({ resolver: yupResolver(schema) })
  const [loading, setLoading] = useState(false)
  const password = watch("password") || ""

  const onSubmit = async (values) => {
    setLoading(true)
    try {
      await api.post("/api/auth/register", values)
      window.location.href = "/login"
    } catch (e) {
      alert(e.response?.data?.message || "Registration failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-2xl font-semibold">Create your account</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Name</label>
            <input className="w-full rounded border p-2 bg-white/70 dark:bg-zinc-900" {...register("name")} />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input className="w-full rounded border p-2 bg-white/70 dark:bg-zinc-900" {...register("email")} />
            {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              className="w-full rounded border p-2 bg-white/70 dark:bg-zinc-900"
              {...register("password")}
            />
            <PasswordStrength password={password} />
            {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
          </div>
          <button disabled={loading} className="w-full rounded bg-blue-600 text-white py-2 hover:bg-blue-700">
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>
        <p className="text-sm">
          Have an account?{" "}
          <Link className="underline" href="/login">
            Login
          </Link>
        </p>
      </div>
    </main>
  )
}
