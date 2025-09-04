"use client";

import { useEffect, useMemo, useState } from "react";
import api from "@/lib/axios";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth-store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

function useDebounced(value, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export default function PostsPage() {
  const { user } = useAuthStore();
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // post or null
  const [confirmId, setConfirmId] = useState(null);

  const dq = useDebounced(q);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/api/posts", {
        params: { q: dq, page, limit: 10 },
      });
      setItems(data.items);
      setPages(data.pages || 1);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to load posts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq, page]);

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(post) {
    setEditing(post);
    setModalOpen(true);
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/api/posts/${id}`);
      toast.success("Post deleted");
      setConfirmId(null);
      load();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to delete");
    }
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Posts</h2>
          <p className="text-sm text-muted-foreground">
            Create, edit, and manage your content.
          </p>
        </div>
        <Button onClick={openCreate}>New Post</Button>
      </header>

      <div className="rounded-lg border p-4">
        <div className="mb-3 flex gap-2">
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search title or content…"
          />
          <Button variant="outline" onClick={() => load()} disabled={loading}>
            Search
          </Button>
        </div>

        <div className="rounded-md border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-secondary">
              <tr className="[&>th]:px-3 [&>th]:py-2 text-left">
                <th>Title</th>
                <th>Tags</th>
                <th>Updated</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="[&>tr>*]:px-3 [&>tr>*]:py-2">
              {items.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center text-muted-foreground py-8"
                  >
                    {loading ? "Loading…" : "No posts found"}
                  </td>
                </tr>
              )}
              {items.map((row) => {
                const authorId = row?.author?._id ?? row?.author;
                const isAuthor =
                  user && authorId && String(authorId) === String(user.id);
                return (
                  <tr key={row._id} className="border-t">
                    <td
                      className="font-medium max-w-[480px] truncate"
                      title={row.title}
                    >
                      {row.title}
                    </td>
                    <td className="text-muted-foreground">
                      {(row.tags || []).join(", ")}
                    </td>
                    <td className="text-muted-foreground">
                      {new Date(
                        row.updatedAt || row.createdAt
                      ).toLocaleString()}
                    </td>
                    <td className="text-right space-x-2">
                      {isAuthor && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEdit(row)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setConfirmId(row._id)}
                          >
                            Delete
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between text-sm">
          <span>
            Page {page} of {pages}
          </span>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      <EditCreateModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initial={editing}
        onSaved={() => {
          setModalOpen(false);
          load();
        }}
      />

      <AlertDialog
        open={!!confirmId}
        onOpenChange={(o) => !o && setConfirmId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this post?</AlertDialogTitle>
          </AlertDialogHeader>
          <p className="text-sm text-muted-foreground">
            This action cannot be undone.
          </p>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleDelete(confirmId)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EditCreateModal({ open, onOpenChange, initial, onSaved }) {
  const isEdit = !!initial?._id;
  const [title, setTitle] = useState(initial?.title || "");
  const [content, setContent] = useState(initial?.content || "");
  const [tags, setTags] = useState((initial?.tags || []).join(", "));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle(initial?.title || "");
      setContent(initial?.content || "");
      setTags((initial?.tags || []).join(", "));
    }
  }, [open, initial]);

  async function onSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Title and content are required");
      return;
    }
    setSubmitting(true);
    const payload = {
      title: title.trim(),
      content: content.trim(),
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };
    try {
      if (isEdit) {
        await api.put(`/api/posts/${initial._id}`, payload);
        toast.success("Post updated");
      } else {
        await api.post("/api/posts", payload);
        toast.success("Post created");
      }
      onSaved?.();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to save post");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Post" : "New Post"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-1">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={6}
            />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="tags">Tags (comma separated)</Label>
            <Input
              id="tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : isEdit ? "Save Changes" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
