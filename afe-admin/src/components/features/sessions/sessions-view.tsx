"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarBlank,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  SpinnerGap,
  Trash,
  X,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { MediaUploader } from "@/components/shared/media-uploader";
import { formatDateTime, formatINR } from "@/lib/format";
import type { SessionDTO } from "@/server/repositories/session.repository";

interface SessionFormState {
  title: string;
  description: string;
  sessionType: "NORMAL" | "DDFPL";
  mode: "Online" | "Offline";
  price: string;
  thumbnail: string;
  dateTimes: string[];
}

const EMPTY_FORM: SessionFormState = {
  title: "",
  description: "",
  sessionType: "NORMAL",
  mode: "Online",
  price: "0",
  thumbnail: "",
  dateTimes: [""],
};

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function SessionsView() {
  const [sessions, setSessions] = useState<SessionDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SessionFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<SessionDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "50" });
      if (search.trim()) params.set("search", search.trim());
      if (modeFilter !== "ALL") params.set("mode", modeFilter);
      if (typeFilter !== "ALL") params.set("sessionType", typeFilter);

      const res = await fetch(`/api/v1/admin/sessions?${params}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to load sessions.");
      }
      setSessions(json.data ?? []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load sessions.");
    } finally {
      setLoading(false);
    }
  }, [search, modeFilter, typeFilter]);

  useEffect(() => {
    const t = setTimeout(() => void fetchSessions(), 250);
    return () => clearTimeout(t);
  }, [fetchSessions]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(s: SessionDTO) {
    setEditingId(s._id);
    setForm({
      title: s.title,
      description: s.description,
      sessionType: s.sessionType,
      mode: s.mode,
      price: String(s.price),
      thumbnail: s.thumbnail,
      dateTimes: s.dateTimes.length ? s.dateTimes.map(toLocalInput) : [""],
    });
    setDialogOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const validDates = form.dateTimes
        .map((d) => d.trim())
        .filter(Boolean)
        .map((d) => new Date(d).toISOString());

      const payload = {
        title: form.title,
        description: form.description,
        sessionType: form.sessionType,
        mode: form.mode,
        price: Number(form.price),
        thumbnail: form.thumbnail,
        dateTimes: validDates,
      };

      const url = editingId
        ? `/api/v1/admin/sessions/${editingId}`
        : "/api/v1/admin/sessions";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Could not save session.");
      }

      toast.success(editingId ? "Session updated." : "Session created.");
      setDialogOpen(false);
      await fetchSessions();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save session.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/admin/sessions/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to delete session.");
      }
      toast.success("Session deleted.");
      setDeleteTarget(null);
      await fetchSessions();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete session.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-tight">
            Sessions
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage NORMAL and DDFPL workshops (supports free â‚¹0 sessions and up to 3 slots).
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          New Session
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <MagnifyingGlass className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search sessionsâ€¦"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={typeFilter} onValueChange={(v) => v && setTypeFilter(v)}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Types</SelectItem>
            <SelectItem value="NORMAL">NORMAL</SelectItem>
            <SelectItem value="DDFPL">DDFPL</SelectItem>
          </SelectContent>
        </Select>
        <Select value={modeFilter} onValueChange={(v) => v && setModeFilter(v)}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Modes</SelectItem>
            <SelectItem value="Online">Online</SelectItem>
            <SelectItem value="Offline">Offline</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <CalendarBlank className="size-10 text-muted-foreground" />
            <p className="text-sm font-medium">No sessions found</p>
            <p className="text-xs text-muted-foreground">
              Create your first financial workshop session to make it available in the app.
            </p>
            <Button onClick={openCreate}>
              <Plus className="size-4" />
              Create Session
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sessions.map((s) => (
            <Card key={s._id} className="overflow-hidden pt-0">
              <div className="aspect-video w-full overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.thumbnail}
                  alt={s.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant={s.sessionType === "DDFPL" ? "default" : "secondary"}>
                      {s.sessionType}
                    </Badge>
                    <Badge variant="outline">{s.mode}</Badge>
                  </div>
                  <span className="font-heading text-sm font-semibold tabular-nums">
                    {s.price === 0 ? "Free" : formatINR(s.price)}
                  </span>
                </div>
                <div>
                  <h3 className="line-clamp-1 font-heading text-base font-semibold">
                    {s.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {s.description}
                  </p>
                </div>
                <div className="space-y-1 text-xs text-muted-foreground">
                  {s.dateTimes.map((dt, idx) => (
                    <p key={idx} className="tabular-nums">
                      â€¢ {formatDateTime(dt)}
                    </p>
                  ))}
                </div>
                <div className="flex items-center justify-end gap-2 border-t pt-3">
                  <Button variant="outline" size="sm" onClick={() => openEdit(s)}>
                    <PencilSimple className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteTarget(s)}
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {editingId ? "Edit Session" : "Create Session"}
            </DialogTitle>
            <DialogDescription>
              Configure session details, pricing, and up to 3 date/time slots.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="s-title">Title</Label>
              <Input
                id="s-title"
                required
                minLength={3}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-desc">Description</Label>
              <Textarea
                id="s-desc"
                required
                minLength={5}
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select
                  value={form.sessionType}
                  onValueChange={(v) =>
                    v && setForm({ ...form, sessionType: v as "NORMAL" | "DDFPL" })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NORMAL">NORMAL</SelectItem>
                    <SelectItem value="DDFPL">DDFPL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Mode</Label>
                <Select
                  value={form.mode}
                  onValueChange={(v) =>
                    v && setForm({ ...form, mode: v as "Online" | "Offline" })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Online">Online</SelectItem>
                    <SelectItem value="Offline">Offline</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-price">Price (INR)</Label>
                <Input
                  id="s-price"
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
            </div>

            <MediaUploader
              id="s-thumb"
              label="Thumbnail"
              resourceType="image"
              value={form.thumbnail}
              onChange={(url) => setForm({ ...form, thumbnail: url })}
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Date &amp; Time Slots (1â€“3)</Label>
                {form.dateTimes.length < 3 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() =>
                      setForm({ ...form, dateTimes: [...form.dateTimes, ""] })
                    }
                  >
                    <Plus className="size-3" />
                    Add slot
                  </Button>
                )}
              </div>
              {form.dateTimes.map((val, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    type="datetime-local"
                    required
                    value={val}
                    onChange={(e) => {
                      const next = [...form.dateTimes];
                      next[idx] = e.target.value;
                      setForm({ ...form, dateTimes: next });
                    }}
                  />
                  {form.dateTimes.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remove slot"
                      onClick={() =>
                        setForm({
                          ...form,
                          dateTimes: form.dateTimes.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <X className="size-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <SpinnerGap className="size-4 animate-spin" />}
                {saving ? "Savingâ€¦" : editingId ? "Save Changes" : "Create Session"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete session?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes <strong>{deleteTarget?.title}</strong>. Sessions with active
              user registrations cannot be deleted.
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
