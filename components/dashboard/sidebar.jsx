"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/posts", label: "Posts" },
  { href: "/dashboard/activity", label: "Activity" },
  { href: "/dashboard/profile", label: "Profile" },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-60 border-r bg-white/50 dark:bg-zinc-950/50">
      <div className="p-4 text-lg font-semibold">Dashboard</div>
      <nav className="flex flex-col">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={`px-4 py-2 ${
              pathname === it.href
                ? "bg-blue-600 text-white"
                : "hover:bg-gray-100 dark:hover:bg-zinc-900"
            }`}
          >
            {it.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
