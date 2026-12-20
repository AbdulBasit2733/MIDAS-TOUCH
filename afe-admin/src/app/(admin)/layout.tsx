import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth/guards";
import { AdminShell } from "@/components/layout/admin-shell";
import { Skeleton } from "@/components/ui/skeleton";

async function AuthenticatedAdminFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getSessionAdmin();
  if (!admin) {
    redirect("/auth/signin");
  }
  return <AdminShell admin={admin}>{children}</AdminShell>;
}

function ShellFallback() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden w-60 border-r bg-sidebar p-4 lg:block">
        <Skeleton className="h-8 w-32" />
        <div className="mt-6 space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      </div>
      <div className="flex-1 p-6">
        <Skeleton className="h-8 w-48" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AuthenticatedAdminFrame>{children}</AuthenticatedAdminFrame>
    </Suspense>
  );
}
