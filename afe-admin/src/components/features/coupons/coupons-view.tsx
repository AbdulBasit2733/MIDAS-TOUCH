"use client";

import { useCallback, useEffect, useState } from "react";
import {
  MagnifyingGlass,
  PencilSimple,
  Plus,
  SpinnerGap,
  Tag,
  Trash,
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
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatShortDate } from "@/lib/format";
import type { CouponDTO } from "@/server/repositories/coupon.repository";

const EMPTY_FORM = {
  name: "",
  code: "",
  discount: "10",
  expiryDate: "",
  maxUsage: "",
  isActive: true,
};

export function CouponsView() {
  const [coupons, setCoupons] = useState<CouponDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CouponDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/coupons", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to load coupons.");
      setCoupons(json.data ?? []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load coupons.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/admin/coupons", { cache: "no-store" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok || !json.success) {
          throw new Error(json.message || "Failed to load coupons.");
        }
        setCoupons(json.data ?? []);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(err instanceof Error ? err.message : "Failed to load coupons.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = coupons.filter(
    (c) =>
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(c: CouponDTO) {
    setEditingId(c._id);
    setForm({
      name: c.name,
      code: c.code,
      discount: String(c.discount),
      expiryDate: c.expiryDate.slice(0, 10),
      maxUsage: c.maxUsage ? String(c.maxUsage) : "",
      isActive: c.isActive,
    });
    setDialogOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        code: form.code.toUpperCase().trim(),
        discount: Number(form.discount),
        expiryDate: new Date(`${form.expiryDate}T23:59:59.000Z`).toISOString(),
        maxUsage: form.maxUsage ? Number(form.maxUsage) : null,
        isActive: form.isActive,
      };
      const url = editingId
        ? `/api/v1/admin/coupons/${editingId}`
        : "/api/v1/admin/coupons";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Could not save coupon.");
      toast.success(editingId ? "Coupon updated." : "Coupon created.");
      setDialogOpen(false);
      await loadCoupons();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save coupon.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/admin/coupons/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Delete failed.");
      toast.success("Coupon deleted.");
      setDeleteTarget(null);
      await loadCoupons();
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
          <h2 className="font-heading text-xl font-semibold tracking-tight">Coupons</h2>
          <p className="text-sm text-muted-foreground">
            Codes are automatically normalized to uppercase and validated server-side.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          New Coupon
        </Button>
      </div>

      <div className="relative max-w-md">
        <MagnifyingGlass className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
        <Input
          placeholder="Search by code or nameâ€¦"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <Tag className="size-10 text-muted-foreground" />
              <p className="text-sm font-medium">No coupons found</p>
              <Button onClick={openCreate}>
                <Plus className="size-4" />
                Create Coupon
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-right">Discount</TableHead>
                    <TableHead className="text-right">Usage</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((c) => {
                    const expired = new Date(c.expiryDate) <= new Date();
                    return (
                      <TableRow key={c._id}>
                        <TableCell>
                          <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs font-semibold">
                            {c.code}
                          </code>
                        </TableCell>
                        <TableCell className="font-medium">{c.name}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {c.discount}%
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {c.usageCount} / {c.maxUsage ?? "âˆž"}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {formatShortDate(c.expiryDate)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              expired ? "destructive" : c.isActive ? "default" : "secondary"
                            }
                          >
                            {expired ? "Expired" : c.isActive ? "Active" : "Paused"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Edit ${c.code}`}
                              onClick={() => openEdit(c)}
                            >
                              <PencilSimple className="size-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Delete ${c.code}`}
                              onClick={() => setDeleteTarget(c)}
                            >
                              <Trash className="size-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {editingId ? "Edit Coupon" : "Create Coupon"}
            </DialogTitle>
            <DialogDescription>
              Discount percentages must be between 1% and 100%.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="c-name">Campaign Name</Label>
              <Input
                id="c-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="c-code">Code</Label>
                <Input
                  id="c-code"
                  required
                  minLength={4}
                  maxLength={20}
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }
                  className="font-mono uppercase"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-discount">Discount (%)</Label>
                <Input
                  id="c-discount"
                  type="number"
                  required
                  min={1}
                  max={100}
                  value={form.discount}
                  onChange={(e) => setForm({ ...form, discount: e.target.value })}
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="c-expiry">Expiry Date</Label>
                <Input
                  id="c-expiry"
                  type="date"
                  required
                  value={form.expiryDate}
                  onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-max">Max Usage (optional)</Label>
                <Input
                  id="c-max"
                  type="number"
                  min={1}
                  placeholder="Unlimited"
                  value={form.maxUsage}
                  onChange={(e) => setForm({ ...form, maxUsage: e.target.value })}
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">Active</p>
                <p className="text-xs text-muted-foreground">
                  Allow users to redeem this coupon code.
                </p>
              </div>
              <Switch
                checked={form.isActive}
                onCheckedChange={(checked) => setForm({ ...form, isActive: checked })}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <SpinnerGap className="size-4 animate-spin" />}
                {saving ? "Savingâ€¦" : editingId ? "Save Changes" : "Create Coupon"}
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
            <AlertDialogTitle>Delete coupon?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes code <strong>{deleteTarget?.code}</strong>.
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
