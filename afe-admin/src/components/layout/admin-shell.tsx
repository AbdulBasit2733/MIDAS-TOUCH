"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import {
  CalendarCheck,
  ChartLineUp,
  Gear,
  List,
  SignOut,
  Tag,
  UserCircle,
  Users,
  VideoCamera,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ADMIN_NAV_ITEMS, type NavItemConfig } from "@/config/nav";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import type { SafeAdmin } from "@/server/repositories/admin.repository";

const ICON_MAP = {
  dashboard: ChartLineUp,
  sessions: CalendarCheck,
  tutorials: VideoCamera,
  coupons: Tag,
  users: Users,
  profile: UserCircle,
  settings: Gear,
} as const;

const NAV_GROUPS: NavItemConfig["group"][] = ["Overview", "Management", "Account"];

function SidebarContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-xs font-bold tracking-tight text-primary-foreground shadow-sm">
          AF
        </div>
        <div className="min-w-0">
          <p className="truncate font-heading text-sm font-semibold tracking-tight text-sidebar-foreground">
            {siteConfig.name}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {siteConfig.organization}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
        {NAV_GROUPS.map((group) => {
          const items = ADMIN_NAV_ITEMS.filter((item) => item.group === group);
          return (
            <div key={group} className="space-y-1">
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/80">
                {group}
              </p>
              {items.map((item) => {
                const Icon = ICON_MAP[item.icon];
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-muted-foreground hover:bg-sidebar-accent/55 hover:text-sidebar-foreground"
                    )}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-primary"
                      />
                    )}
                    <Icon
                      className={cn(
                        "size-4 shrink-0 transition-colors",
                        active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                      )}
                      weight={active ? "fill" : "regular"}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border px-4 py-3 text-[11px] text-muted-foreground">
        <div className="flex items-center justify-between">
          <Link
            href={siteConfig.links.privacy}
            className="hover:text-primary hover:underline"
          >
            Privacy
          </Link>
          <Link
            href={siteConfig.links.terms}
            className="hover:text-primary hover:underline"
          >
            Terms
          </Link>
          <Link
            href={siteConfig.links.accountDeletion}
            className="hover:text-primary hover:underline"
          >
            Deletion
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminShell({
  admin,
  children,
}: {
  admin: SafeAdmin;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (
    (admin.firstname?.[0] ?? admin.username?.[0] ?? "A") +
    (admin.lastname?.[0] ?? "")
  ).toUpperCase();

  const currentNav = ADMIN_NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  async function handleLogout() {
    toast.success("Signed out.");
    await signOut({ redirectTo: "/auth/signin" });
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop Sidebar (30% Secondary Surface) */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Mobile Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 bg-sidebar p-0">
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <SidebarContent
            pathname={pathname}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
            >
              <List className="size-5" />
            </Button>
            <div className="flex items-center gap-2 text-sm">
              <span className="hidden text-muted-foreground sm:inline">
                {currentNav?.group ?? "Admin"}
              </span>
              <span className="hidden text-muted-foreground/50 sm:inline">/</span>
              <h1 className="font-heading text-sm font-semibold tracking-tight text-foreground sm:text-base">
                {currentNav?.label ?? "Admin"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="h-9 gap-2 rounded-full px-2 hover:bg-accent"
                    aria-label="Account menu"
                  />
                }
              >
                <Avatar className="size-7 ring-1 ring-primary/20">
                  <AvatarImage src={admin.profilePic || undefined} alt={admin.username} />
                  <AvatarFallback className="bg-primary text-[11px] font-semibold text-primary-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-36 truncate text-sm font-medium sm:inline">
                  {admin.firstname || admin.username}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {admin.username}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {admin.email}
                    </p>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/settings?tab=profile" />}>
                  <UserCircle className="size-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/settings?tab=general" />}>
                  <Gear className="size-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                  <SignOut className="size-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
