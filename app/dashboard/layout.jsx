import Sidebar from "@/components/dashboard/sidebar";
import RequireAuth from "@/components/auth/require-auth";
import UserMenu from "@/components/dashboard/user-menu";

export default function RootLayout({ children }) {
  return (
    <RequireAuth>
      <div className="min-h-screen">
        <div className="flex min-h-screen">
          <aside className="hidden md:flex w-64 flex-col border-r bg-secondary/50">
            <Sidebar />
          </aside>
          <div className="flex-1 flex flex-col">
            <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
                <h1 className="text-lg font-semibold">BlogPress</h1>
                <UserMenu />
              </div>
            </header>
            <main className="mx-auto w-full max-w-6xl p-4 md:p-6">
              {children}
            </main>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
