"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CaretLeft,
  CaretRight,
  Export,
  Eye,
  MagnifyingGlass,
  SpinnerGap,
  Trash,
  Users as UsersIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatINR, formatShortDate } from "@/lib/format";
import type { SafeUser } from "@/server/repositories/user.repository";

interface RegisteredSessionRow {
  _id: string;
  selectedDate: string;
  originalPrice: number;
  discountedPrice: number;
  paymentStatus: "Pending" | "Paid" | "Failed";
  sessionId?: { title: string; sessionType: string; mode: string } | null;
}

interface UserDetail extends SafeUser {
  registeredSessions: RegisteredSessionRow[];
}

export function UsersView() {
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const [exporting, setExporting] = useState(false);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<SafeUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (search.trim()) params.set("search", search.trim());
      if (verifiedFilter !== "ALL") params.set("isVerified", verifiedFilter);
      const res = await fetch(`/api/v1/admin/users?${params}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to load users.");
      setUsers(json.data ?? []);
      setTotalPages(Math.max(1, json.pagination?.totalPages ?? 1));
      setTotalUsers(json.pagination?.totalUsers ?? 0);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [page, search, verifiedFilter]);

  useEffect(() => {
    const t = setTimeout(() => void loadUsers(), 250);
    return () => clearTimeout(t);
  }, [loadUsers]);

  async function openDetail(u: SafeUser) {
    setDetailOpen(true);
    setDetailLoading(true);
    setSelectedUser(null);
    try {
      const res = await fetch(`/api/v1/admin/users/${u._id}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to fetch user.");
      setSelectedUser(json.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load user details.");
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  }

  async function handlePaymentToggle(
    regId: string,
    nextStatus: "Pending" | "Paid" | "Failed"
  ) {
    try {
      const res = await fetch(`/api/v1/admin/registrations/${regId}/payment-status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Update failed.");
      toast.success(`Payment status set to ${nextStatus}.`);
      setSelectedUser((prev) =>
        prev
          ? {
              ...prev,
              registeredSessions: prev.registeredSessions.map((r) =>
                r._id === regId ? { ...r, paymentStatus: nextStatus } : r
              ),
            }
          : prev
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update status.");
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch("/api/v1/admin/users/export");
      if (!res.ok) throw new Error("Export failed.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `afe-users-${new Date().toISOString().slice(0, 10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Excel export downloaded.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setExporting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/admin/users/${deleteTarget._id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Delete failed.");
      toast.success("User deleted.");
      setDeleteTarget(null);
      await loadUsers();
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
          <h2 className="font-heading text-xl font-semibold tracking-tight">Users</h2>
          <p className="text-sm text-muted-foreground tabular-nums">
            {totalUsers.toLocaleString("en-IN")} total registered members. PII is masked by default.
          </p>
        </div>
        <Button variant="outline" disabled={exporting} onClick={handleExport}>
          {exporting ? (
            <SpinnerGap className="size-4 animate-spin" />
          ) : (
            <Export className="size-4" />
          )}
          {exporting ? "Exportingâ€¦" : "Export Excel"}
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <MagnifyingGlass className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search name, email, or phoneâ€¦"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="pl-9"
          />
        </div>
        <Select
          value={verifiedFilter}
          onValueChange={(v) => {
            if (!v) return;
            setPage(1);
            setVerifiedFilter(v);
          }}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Verification" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Status</SelectItem>
            <SelectItem value="true">Verified</SelectItem>
            <SelectItem value="false">Unverified</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <UsersIcon className="size-10 text-muted-foreground" />
              <p className="text-sm font-medium">No users match your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead className="text-right">Income</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u._id}>
                      <TableCell className="font-medium">
                        {u.firstname} {u.lastname}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell className="tabular-nums">
                        {u.phone || "â€”"}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatINR(u.income)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={u.isVerified ? "default" : "secondary"}>
                          {u.isVerified ? "Verified" : "Pending"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`View ${u.firstname}`}
                            onClick={() => openDetail(u)}
                          >
                            <Eye className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete ${u.firstname}`}
                            onClick={() => setDeleteTarget(u)}
                          >
                            <Trash className="size-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span className="tabular-nums">
          Page {page} of {totalPages}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <CaretLeft className="size-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
            <CaretRight className="size-4" />
          </Button>
        </div>
      </div>

      <Sheet open={detailOpen} onOpenChange={setDetailOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="font-heading">
              {selectedUser
                ? `${selectedUser.firstname} ${selectedUser.lastname}`
                : "User Details"}
            </SheetTitle>
            <SheetDescription>
              {selectedUser?.email ?? "Loading member profileâ€¦"}
            </SheetDescription>
          </SheetHeader>

          {detailLoading || !selectedUser ? (
            <div className="space-y-3 p-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          ) : (
            <div className="space-y-6 p-4 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-lg border p-3">
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="font-medium tabular-nums">{selectedUser.phone || "â€”"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">DOB</p>
                  <p className="font-medium tabular-nums">{formatShortDate(selectedUser.dob)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Income</p>
                  <p className="font-medium tabular-nums">{formatINR(selectedUser.income)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Net Worth</p>
                  <p className="font-medium tabular-nums">{formatINR(selectedUser.netWorth)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Aadhar (Masked)</p>
                  <p className="font-mono text-xs">{selectedUser.aadharCard || "Not provided"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">PAN (Masked)</p>
                  <p className="font-mono text-xs">{selectedUser.panCard || "Not provided"}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-muted-foreground">Occupation / City</p>
                  <p className="font-medium">
                    {[selectedUser.occupation, selectedUser.city].filter(Boolean).join(" â€¢ ") || "â€”"}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-heading text-sm font-semibold">
                  Registered Sessions ({selectedUser.registeredSessions.length})
                </h3>
                {selectedUser.registeredSessions.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No session registrations yet.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedUser.registeredSessions.map((rs) => (
                      <div
                        key={rs._id}
                        className="flex items-center justify-between gap-3 rounded-lg border p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {rs.sessionId?.title ?? "Session"}
                          </p>
                          <p className="text-xs text-muted-foreground tabular-nums">
                            {formatShortDate(rs.selectedDate)} â€¢ {formatINR(rs.discountedPrice)}
                          </p>
                        </div>
                        <Select
                          value={rs.paymentStatus}
                          onValueChange={(v) =>
                            v &&
                            handlePaymentToggle(
                              rs._id,
                              v as "Pending" | "Paid" | "Failed"
                            )
                          }
                        >
                          <SelectTrigger className="w-28" size="sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Pending">Pending</SelectItem>
                            <SelectItem value="Paid">Paid</SelectItem>
                            <SelectItem value="Failed">Failed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete user account?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes{" "}
              <strong>
                {deleteTarget?.firstname} {deleteTarget?.lastname}
              </strong>{" "}
              and cascades across all their registered sessions and tokens.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={deleting} onClick={handleDelete}>
              {deleting && <SpinnerGap className="size-4 animate-spin" />}
              Delete User
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
