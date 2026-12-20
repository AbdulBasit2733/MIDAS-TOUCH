"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CheckCircle, ShieldWarning, SpinnerGap } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function AccountDeletionContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function handleRequestDeletion(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const res = await fetch("/api/v1/users/request-delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Request failed.");
      setDone(true);
      setEmail("");
      toast.success("Confirmation instructions sent if the account exists.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setPending(false);
    }
  }

  async function handleConfirmDeletion() {
    if (!token) return;
    setPending(true);
    try {
      const res = await fetch("/api/v1/users/confirm-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Invalid or expired link.");
      setDone(true);
      toast.success("Account deleted permanently.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete account.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-lg shadow-sm">
        <CardHeader className="space-y-1">
          <div className="mb-1 flex items-center gap-2 text-destructive">
            <ShieldWarning className="size-5" weight="fill" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              A.F.E Account Deletion
            </span>
          </div>
          <CardTitle className="font-heading text-2xl font-semibold">
            {token ? "Confirm Account Deletion" : "Request Account Deletion"}
          </CardTitle>
          <CardDescription>
            {token
              ? "This permanently deletes your profile, registered sessions, and tokens."
              : "Submit your registered email to receive a confirmation link."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {done ? (
            <div className="space-y-3 rounded-lg border bg-muted/40 p-5 text-center">
              <CheckCircle className="mx-auto size-8 text-success" weight="fill" />
              <p className="font-medium">
                {token
                  ? "Your account has been permanently deleted."
                  : "Request received"}
              </p>
              <p className="text-sm text-muted-foreground">
                {token
                  ? "All associated profile records and session registrations have been removed."
                  : "If an account is registered under that email, a single-use confirmation link has been sent (valid for 30 minutes)."}
              </p>
              <Button variant="outline" render={<Link href="/privacy" />}>
                Read Privacy Policy
              </Button>
            </div>
          ) : token ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                This action cannot be undone. Click below only if you want to permanently
                erase your A.F.E account.
              </div>
              <Button
                variant="destructive"
                size="lg"
                className="w-full"
                disabled={pending}
                onClick={handleConfirmDeletion}
              >
                {pending && <SpinnerGap className="size-4 animate-spin" />}
                {pending ? "Deleting account…" : "Permanently Delete My Account"}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleRequestDeletion} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="delete-email">Registered Email Address</Label>
                <Input
                  id="delete-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <Button
                type="submit"
                variant="destructive"
                size="lg"
                className="w-full"
                disabled={pending}
              >
                {pending && <SpinnerGap className="size-4 animate-spin" />}
                {pending ? "Sending link…" : "Send Confirmation Link"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function UserDeleteAccountPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-muted/30" />}>
      <AccountDeletionContent />
    </Suspense>
  );
}
