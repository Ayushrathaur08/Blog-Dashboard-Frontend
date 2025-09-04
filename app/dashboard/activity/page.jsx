"use client";

import { useEffect, useState } from "react";
import api from "../../../lib/axios";
import { formatDistanceToNowStrict, parseISO } from "date-fns";

const ACTION_LABELS = {
  login: { label: "Logged in", color: "bg-green-100 text-green-700" },
  register: { label: "Registered", color: "bg-blue-100 text-blue-700" },
  create_post: {
    label: "Created post",
    color: "bg-indigo-100 text-indigo-700",
  },
  update_post: {
    label: "Updated post",
    color: "bg-yellow-100 text-yellow-700",
  },
  delete_post: { label: "Deleted post", color: "bg-red-100 text-red-700" },
  change_password: {
    label: "Changed password",
    color: "bg-pink-100 text-pink-700",
  },
};

function ActivityItem({ item }) {
  const a = ACTION_LABELS[item.action] || {
    label: item.action,
    color: "bg-muted/10 text-muted-foreground",
  };
  const time = item.createdAt
    ? formatDistanceToNowStrict(parseISO(item.createdAt), { addSuffix: true })
    : "just now";
  // build a descriptive message using meta
  let description = null;
  if (item.entity === "post") {
    if (item.action === "delete_post") {
      description = item.meta?.title
        ? `Deleted post: "${item.meta.title}"`
        : "Deleted a post";
    } else if (item.action === "update_post") {
      description = item.meta?.title
        ? `Updated post: "${item.meta.title}"`
        : "Updated a post";
    } else if (item.action === "create_post") {
      description = item.meta?.title
        ? `Created post: "${item.meta.title}"`
        : "Created a post";
    } else {
      description = item.meta?.title || "Post activity";
    }
  } else if (item.entity === "user") {
    const who = item.meta?.name || item.meta?.email || item.entityId;
    if (item.action === "login") description = `User logged in — ${who}`;
    else if (item.action === "register")
      description = `User registered — ${who}`;
    else if (item.action === "logout") description = `User logged out — ${who}`;
    else if (item.action === "change_password")
      description = `Password changed — ${who}`;
    else description = item.meta?.name || item.meta?.email || item.action;
  } else {
    description = item.meta?.notes || item.action;
  }

  return (
    <div className="flex gap-3 items-start p-3 hover:bg-muted/5 rounded-md md:p-4">
      <div
        className={`shrink-0 rounded-full w-10 h-10 flex items-center justify-center text-sm font-semibold ${a.color}`}
        aria-hidden
      >
        {item.action?.[0]?.toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div className="truncate">
            <div className="text-sm font-medium text-foreground truncate">
              {a.label}
            </div>
            <div className="text-sm text-muted-foreground truncate">
              {description}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-xs text-muted-foreground whitespace-nowrap">
              {time}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ActivityPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .get("/api/activity")
      .then((res) => {
        if (!mounted) return;
        setItems(res.data || []);
      })
      .catch((err) => {
        console.error(err);
        if (!mounted) return;
        setError(err?.response?.data || "Failed to load activity");
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      <header>
        <h2 className="text-lg font-semibold">Activity</h2>
        <p className="text-sm text-muted-foreground">
          Recent actions in your account.
        </p>
      </header>

      <div className="rounded-lg border">
        <div className="p-3 text-sm font-medium">Latest activity</div>
        <div className="divide-y">
          {loading && (
            <div className="p-4 text-sm text-muted-foreground">Loading…</div>
          )}
          {!loading && items.length === 0 && (
            <div className="p-4 text-sm text-muted-foreground">
              No recent activity.
            </div>
          )}
          {error && (
            <div className="p-4 text-sm text-red-600">{String(error)}</div>
          )}
          {!loading &&
            items.map((it) => <ActivityItem key={it._id} item={it} />)}
        </div>
      </div>
    </div>
  );
}
