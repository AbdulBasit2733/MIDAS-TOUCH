"use client";

import { useCallback, useEffect, useState } from "react";
import {
  MagnifyingGlass,
  PencilSimple,
  Play,
  Plus,
  SpinnerGap,
  Trash,
  VideoCamera,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { MediaUploader } from "@/components/shared/media-uploader";
import { extractYouTubeVideoId } from "@/lib/format";
import type { TutorialDTO } from "@/server/repositories/tutorial.repository";

const EMPTY_FORM = {
  title: "",
  description: "",
  thumbnailUrl: "",
  videoUrl: "",
};

export function TutorialsView() {
  const [tutorials, setTutorials] = useState<TutorialDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [preview, setPreview] = useState<TutorialDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TutorialDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadTutorials = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "50" });
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`/api/v1/admin/tutorials?${params}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Failed to load tutorials.");
      setTutorials(json.data ?? []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load tutorials.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => void loadTutorials(), 250);
    return () => clearTimeout(t);
  }, [loadTutorials]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(tut: TutorialDTO) {
    setEditingId(tut._id);
    setForm({
      title: tut.title,
      description: tut.description,
      thumbnailUrl: tut.thumbnailUrl,
      videoUrl: tut.videoUrl,
    });
    setDialogOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId
        ? `/api/v1/admin/tutorials/${editingId}`
        : "/api/v1/admin/tutorials";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Could not save tutorial.");
      }
      toast.success(editingId ? "Tutorial updated." : "Tutorial created.");
      setDialogOpen(false);
      await loadTutorials();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save tutorial.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/admin/tutorials/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Delete failed.");
      }
      toast.success("Tutorial deleted.");
      setDeleteTarget(null);
      await loadTutorials();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-tight">
            Tutorials
          </h2>
          <p className="text-sm text-muted-foreground">
            Publish YouTube links or signed Cloudinary videos for the A.F.E mobile app.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          New Tutorial
        </Button>
      </div>

      <div className="relative max-w-md">
        <MagnifyingGlass className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
        <Input
          placeholder="Search tutorialsâ€¦"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : tutorials.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <VideoCamera className="size-10 text-muted-foreground" />
            <p className="text-sm font-medium">No tutorials found</p>
            <Button onClick={openCreate}>
              <Plus className="size-4" />
              Add Tutorial
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tutorials.map((t) => (
            <Card key={t._id} className="overflow-hidden pt-0">
              <div className="group relative aspect-video w-full overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={t.thumbnailUrl}
                  alt={t.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <button
                  type="button"
                  onClick={() => setPreview(t)}
                  aria-label={`Preview ${t.title}`}
                  className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <span className="flex size-12 items-center justify-center rounded-full bg-background/90 text-foreground shadow">
                    <Play className="size-5" weight="fill" />
                  </span>
                </button>
              </div>
              <CardContent className="space-y-2 p-4">
                <h3 className="line-clamp-1 font-heading text-base font-semibold">
                  {t.title}
                </h3>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {t.description}
                </p>
                <div className="flex items-center justify-end gap-2 border-t pt-3">
                  <Button variant="ghost" size="sm" onClick={() => setPreview(t)}>
                    <Play className="size-3.5" />
                    Preview
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => openEdit(t)}>
                    <PencilSimple className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteTarget(t)}
                  >
                    <Trash className="size-3.5" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {editingId ? "Edit Tutorial" : "Add Tutorial"}
            </DialogTitle>
            <DialogDescription>
              Provide a title, description, thumbnail image, and YouTube or video URL.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="t-title">Title</Label>
              <Input
                id="t-title"
                required
                minLength={4}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-desc">Description</Label>
              <Textarea
                id="t-desc"
                required
                minLength={4}
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <MediaUploader
              id="t-thumb"
              label="Thumbnail"
              resourceType="image"
              value={form.thumbnailUrl}
              onChange={(url) => setForm({ ...form, thumbnailUrl: url })}
            />
            <MediaUploader
              id="t-video"
              label="Video (YouTube URL or upload MP4)"
              resourceType="video"
              value={form.videoUrl}
              onChange={(url) => setForm({ ...form, videoUrl: url })}
              placeholder="https://youtube.com/watch?v=..."
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <SpinnerGap className="size-4 animate-spin" />}
                {saving ? "Savingâ€¦" : editingId ? "Save Changes" : "Create Tutorial"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">{preview?.title}</DialogTitle>
            <DialogDescription>{preview?.description}</DialogDescription>
          </DialogHeader>
          {preview && (() => {
            const ytId = extractYouTubeVideoId(preview.videoUrl);
            if (ytId) {
              return (
                <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}`}
                    title={preview.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              );
            }
            return (
              <video
                src={preview.videoUrl}
                poster={preview.thumbnailUrl}
                controls
                className="aspect-video w-full rounded-lg bg-black"
              />
            );
          })()}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete tutorial?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes <strong>{deleteTarget?.title}</strong> from the
              library.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={deleting} onClick={handleDelete}>
              {deleting && <SpinnerGap className="size-4 animate-spin" />}
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
