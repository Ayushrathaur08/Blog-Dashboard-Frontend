"use client"

import { useEffect, useMemo, useState } from "react"
import api from "@/lib/axios"
import { useAuthStore } from "@/store/auth-store"
import { useTheme } from "next-themes"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toogle"

export default function ProfilePage() {
  const { user, setSession } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [name, setName] = useState(user?.name ?? "")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [message, setMessage] = useState(null)
  const { resolvedTheme, theme, setTheme } = useTheme()

  const isDark = useMemo(() => (theme ?? resolvedTheme) === "dark", [theme, resolvedTheme])

  useEffect(() => {
    let ignore = false
    if (!user) {
      setFetching(true)
      api
        .get("/api/users/me")
        .then(({ data }) => {
          if (!ignore) {
            setName(data?.name ?? "")
            const wantDark = Boolean(data?.settings?.darkMode)
            if (wantDark !== isDark) setTheme(wantDark ? "dark" : "light")
            setSession({ user: data, accessToken: useAuthStore.getState().accessToken, remember: useAuthStore.getState().remember })
          }
        })
        .finally(() => setFetching(false))
    } else {
      setName(user.name ?? "")
    }
    return () => {
      ignore = true
    }
  }, [])

  async function saveProfile() {
    setLoading(true)
    setMessage(null)
    try {
      const darkMode = isDark
      const { data } = await api.put("/api/users/me", { name, settings: { darkMode } })
      setSession({ user: data, accessToken: useAuthStore.getState().accessToken, remember: useAuthStore.getState().remember })
      setMessage("Profile updated")
    } catch (e) {
      setMessage(e?.response?.data?.message || "Failed to update profile")
    } finally {
      setLoading(false)
    }
  }

  async function changePassword() {
    if (!currentPassword || !newPassword) {
      setMessage("Enter current and new password")
      return
    }
    setLoading(true)
    setMessage(null)
    try {
      await api.put("/api/users/me/password", { currentPassword, newPassword })
      setMessage("Password updated")
      setCurrentPassword("")
      setNewPassword("")
    } catch (e) {
      setMessage(e?.response?.data?.message || "Failed to update password")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-lg font-semibold">Profile</h2>
        <p className="text-sm text-muted-foreground">Manage your account details and preferences.</p>
      </header>

      <div className="grid gap-6 max-w-2xl">
        <section className="rounded-lg border p-4 space-y-4">
          <h3 className="font-medium">Account</h3>
          <div className="space-y-2">
            <Label htmlFor="name">Display name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Theme</p>
              <p className="text-xs text-muted-foreground">Toggle light/dark mode</p>
            </div>
            <ThemeToggle />
          </div>
          <div>
            <Button onClick={saveProfile} disabled={loading || fetching}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </section>

        <section className="rounded-lg border p-4 space-y-4">
          <h3 className="font-medium">Change Password</h3>
          <div className="space-y-2">
            <Label htmlFor="current">Current password</Label>
            <Input id="current" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new">New password</Label>
            <Input id="new" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <div>
            <Button variant="secondary" onClick={changePassword} disabled={loading}>
              {loading ? "Updating..." : "Update Password"}
            </Button>
          </div>
        </section>

        {message && (
          <div className="rounded-md border p-3 text-sm">
            {message}
          </div>
        )}
      </div>
    </div>
  )
}
