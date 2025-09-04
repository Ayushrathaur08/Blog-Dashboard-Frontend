"use client";

import { useEffect, useState } from "react";
import api from "../../lib/axios";
import { format } from "date-fns";

export function RecentTable() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .get("/api/posts?limit=5&page=1")
      .then((res) => {
        if (!mounted) return;
        setPosts(res.data.items || []);
      })
      .catch((e) => console.error(e))
      .finally(() => mounted && setLoading(false));
    return () => (mounted = false);
  }, []);

  return (
    <div className="rounded-lg border">
      <div className="p-3 text-sm font-medium">Recent posts</div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="text-left">
              <th className="p-3">Title</th>
              <th className="p-3">Views</th>
              <th className="p-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={3} className="p-3 text-sm text-muted-foreground">
                  Loading…
                </td>
              </tr>
            )}
            {!loading && posts.length === 0 && (
              <tr>
                <td colSpan={3} className="p-3 text-sm text-muted-foreground">
                  No posts found.
                </td>
              </tr>
            )}
            {posts.map((p) => (
              <tr key={p._id} className="border-t">
                <td className="p-3 truncate max-w-[40ch]">{p.title}</td>
                <td className="p-3">
                  {Math.floor(200 + Math.random() * 3000)}
                </td>
                <td className="p-3">
                  {format(new Date(p.createdAt), "yyyy-MM-dd")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
