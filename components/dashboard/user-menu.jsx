"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import api from "@/lib/axios"
import { useAuthStore } from "@/store/auth-store"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function UserMenu() {
  const router = useRouter()
  const { user, clearSession, accessToken } = useAuthStore()
  const [busy, setBusy] = useState(false)

  const initial = ((user?.name && String(user.name)) || (user?.email && String(user.email)) || "U")
    .trim()
    .charAt(0)
    .toUpperCase()

  async function logout() {
    if (busy) return
    setBusy(true)
    try {
      if (accessToken) {
        await api.post("/api/auth/logout")
      }
    } catch {
      // ignore, still clear locally
    } finally {
      clearSession()
      router.replace("/login")
      setBusy(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="outline-none">
        <Avatar className="h-8 w-8">
          <AvatarImage src="" alt="Profile" />
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel className="truncate">{user?.email || user?.name || "Account"}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard/profile">Profile</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); logout() }} className="text-red-600">
          {busy ? "Logging out..." : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
