import { Suspense } from "react";
import { SettingsView } from "@/components/features/profile/settings-view";
import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-14 w-72 rounded-xl" />
          <Skeleton className="h-9 w-48 rounded-lg" />
          <Skeleton className="h-64 max-w-2xl rounded-xl" />
        </div>
      }
    >
      <SettingsView />
    </Suspense>
  );
}
