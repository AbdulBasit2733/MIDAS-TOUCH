import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string; weight?: "regular" | "duotone" | "fill" }>;
  featured?: boolean;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  featured = false,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "group relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        featured && "ring-1 ring-primary/25"
      )}
    >
      {featured && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-0.5 bg-primary"
        />
      )}
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0 space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {title}
          </p>
          <p className="truncate font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {value}
          </p>
          {subtitle && (
            <p className="truncate text-xs text-muted-foreground tabular-nums">
              {subtitle}
            </p>
          )}
        </div>
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
            featured
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-accent text-accent-foreground group-hover:bg-primary/15"
          )}
        >
          <Icon className="size-5" weight={featured ? "fill" : "duotone"} />
        </div>
      </CardContent>
    </Card>
  );
}
