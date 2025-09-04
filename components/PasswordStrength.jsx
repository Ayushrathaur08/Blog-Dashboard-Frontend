"use client"
import { useMemo } from "react"

export default function PasswordStrength({ password }) {
  const score = useMemo(() => {
    let s = 0
    if (!password) return 0
    if (password.length >= 8) s++
    if (/[A-Z]/.test(password)) s++
    if (/[a-z]/.test(password)) s++
    if (/[0-9]/.test(password)) s++
    if (/[^A-Za-z0-9]/.test(password)) s++
    return Math.min(s, 4)
  }, [password])

  const labels = ["Weak", "Fair", "Good", "Strong", "Strong"]
  const colors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-500", "bg-green-600"]

  return (
    <div className="mt-2 space-y-1">
      <div className="h-2 bg-gray-200 dark:bg-zinc-800 rounded">
        <div className={`h-2 rounded ${colors[score]}`} style={{ width: `${(score + 1) * 20}%` }} />
      </div>
      <p className="text-xs text-gray-500">{labels[score]}</p>
    </div>
  )
}
