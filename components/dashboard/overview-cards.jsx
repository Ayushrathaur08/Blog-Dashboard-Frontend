"use client";

import { useEffect, useState } from "react";
import api from "../../lib/axios";

export function OverviewCards() {
  const [totals, setTotals] = useState({ postsCount: 0, activities: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api
      .get("/api/analytics")
      .then((res) => {
        if (!mounted) return;
        setTotals(res.data.totals || { postsCount: 0, activities: 0 });
      })
      .catch((e) => console.error(e))
      .finally(() => mounted && setLoading(false));
    return () => (mounted = false);
  }, []);

  const stats = [
    {
      label: "Total Posts",
      value: loading ? "—" : String(totals.postsCount),
      sub: "+8 this week",
    },
    { label: "Views (30d)", value: "24.3k", sub: "+3.2%" },
    { label: "Subscribers", value: "1,204", sub: "+41 new" },
    { label: "Drafts", value: "7", sub: "2 scheduled" },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-lg border p-4">
          <div className="text-sm text-muted-foreground">{s.label}</div>
          <div className="mt-2 text-2xl font-semibold">{s.value}</div>
          <div className="mt-1 text-xs text-muted-foreground">{s.sub}</div>
        </div>
      ))}
    </section>
  );
}
