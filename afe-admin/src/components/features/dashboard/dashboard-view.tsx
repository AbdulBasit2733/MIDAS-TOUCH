"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowClockwise,
  ArrowRight,
  CalendarCheck,
  CurrencyInr,
  Plus,
  Tag,
  Users,
  VideoCamera,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR } from "@/lib/format";
import type { DashboardMetrics } from "@/server/services/dashboard.service";

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const TOOLTIP_STYLE = {
  backgroundColor: "var(--popover)",
  borderColor: "var(--border)",
  borderRadius: "10px",
  fontSize: "12px",
  boxShadow: "0 8px 24px -8px oklch(0 0 0 / 0.16)",
};

export function DashboardView() {
  const [data, setData] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refreshMetrics() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/v1/admin/dashboard", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to load dashboard metrics.");
      }
      setData(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load metrics.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/v1/admin/dashboard", { cache: "no-store" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok || !json.success) {
          throw new Error(json.message || "Failed to load dashboard metrics.");
        }
        setData(json.data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load metrics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-72 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-xl lg:col-span-8" />
          <Skeleton className="h-80 rounded-xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <EmptyState
          icon={ArrowClockwise}
          title="Could not load dashboard metrics"
          description={error || "Please verify your database connection and retry."}
          action={
            <Button variant="outline" onClick={refreshMetrics}>
              <ArrowClockwise className="size-4" />
              Retry
            </Button>
          }
        />
      </Card>
    );
  }

  const { kpis } = data;
  const verificationRate =
    kpis.totalUsers > 0
      ? `${Math.round((kpis.verifiedUsers / kpis.totalUsers) * 100)}% verified`
      : "No users yet";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Overview"
        description="Live KPIs, registrations, and member insights aggregated from MongoDB."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={refreshMetrics}>
              <ArrowClockwise className="size-4" />
              Refresh
            </Button>
            <Button size="sm" render={<Link href="/sessions" />}>
              <Plus className="size-4" />
              New Session
            </Button>
          </>
        }
      />

      {/* 10% Indigo highlight strictly on the primary hero KPI */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          featured
          title="Total Users"
          value={kpis.totalUsers.toLocaleString("en-IN")}
          subtitle={`${kpis.verifiedUsers.toLocaleString("en-IN")} (${verificationRate})`}
          icon={Users}
        />
        <StatCard
          title="Paid Revenue"
          value={formatINR(kpis.paidRevenue)}
          subtitle={`${formatINR(kpis.pendingRevenue)} pending`}
          icon={CurrencyInr}
        />
        <StatCard
          title="Upcoming Sessions"
          value={kpis.upcomingSessions.toLocaleString("en-IN")}
          subtitle={`${kpis.totalRegistrations.toLocaleString("en-IN")} registrations`}
          icon={CalendarCheck}
        />
        <StatCard
          title="Library & Offers"
          value={`${kpis.totalTutorials} tutorials`}
          subtitle={`${kpis.activeCoupons} active coupons`}
          icon={VideoCamera}
        />
      </div>

      {/* Balanced 8/4 primary row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="font-heading text-base font-semibold">
                Monthly Registrations
              </CardTitle>
              <CardDescription>Last 6 months of workshop sign-ups</CardDescription>
            </div>
            <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground tabular-nums">
              {kpis.totalRegistrations} total
            </span>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlyRegistrations}>
                  <defs>
                    <linearGradient id="indigoArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    name="Registrations"
                    stroke="var(--chart-1)"
                    strokeWidth={2.5}
                    fill="url(#indigoArea)"
                    activeDot={{ r: 5, fill: "var(--chart-1)" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-base font-semibold">
              Income Brackets
            </CardTitle>
            <CardDescription>Self-reported annual income</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            {data.incomeDistribution.length === 0 ? (
              <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
                No income data recorded yet.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.incomeDistribution}
                        dataKey="count"
                        nameKey="bracket"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={82}
                        paddingAngle={3}
                      >
                        {data.incomeDistribution.map((_, idx) => (
                          <Cell
                            key={idx}
                            fill={CHART_COLORS[idx % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                  {data.incomeDistribution.map((item, idx) => (
                    <div key={item.bracket} className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        />
                        <span className="truncate">{item.bracket}</span>
                      </span>
                      <span className="font-medium tabular-nums">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Balanced 3-card lower row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-base font-semibold">
              Top Occupations
            </CardTitle>
            <CardDescription>Most common member professions</CardDescription>
          </CardHeader>
          <CardContent>
            {data.occupationBreakdown.length === 0 ? (
              <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
                No occupation data recorded yet.
              </div>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.occupationBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey="occupation"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar
                      dataKey="count"
                      name="Users"
                      fill="var(--chart-3)"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-base font-semibold">
              Delivery Modes
            </CardTitle>
            <CardDescription>Online vs offline sessions</CardDescription>
          </CardHeader>
          <CardContent>
            {data.sessionModes.length === 0 ? (
              <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
                No sessions created yet.
              </div>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.sessionModes} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                    />
                    <YAxis
                      type="category"
                      dataKey="mode"
                      tickLine={false}
                      axisLine={false}
                      width={66}
                      tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar
                      dataKey="count"
                      name="Sessions"
                      fill="var(--chart-2)"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-base font-semibold">
              Quick Actions
            </CardTitle>
            <CardDescription>Jump to common tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { href: "/sessions", label: "Manage Sessions", icon: CalendarCheck },
              { href: "/tutorials", label: "Publish Tutorial", icon: VideoCamera },
              { href: "/coupons", label: "Create Coupon", icon: Tag },
              { href: "/users", label: "Review Users", icon: Users },
            ].map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-center justify-between rounded-lg border border-border/70 bg-muted/40 px-3 py-2.5 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-accent"
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="size-4 text-primary" />
                  <span>{label}</span>
                </span>
                <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
