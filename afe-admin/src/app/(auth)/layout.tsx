import Link from "next/link";
import { ChartLineUp, LockKey, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { siteConfig } from "@/config/site";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Branded 60/40 Split Panel (Deep Indigo architectural canvas) */}
      <aside className="auth-brand-panel relative hidden flex-col justify-between p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-white/15 text-sm font-bold backdrop-blur-sm ring-1 ring-white/25">
            AF
          </div>
          <div>
            <p className="font-heading text-sm font-semibold tracking-tight">
              {siteConfig.name}
            </p>
            <p className="text-xs text-white/70">{siteConfig.organization}</p>
          </div>
        </div>

        <div className="space-y-8">
          <div className="space-y-3">
            <h2 className="font-heading text-3xl leading-tight font-semibold tracking-tight xl:text-4xl">
              Command center for financial education.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-white/75">
              Manage live workshops, tutorials, promotional coupons, and member
              registrations for the A.F.E mobile platform from one secure console.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            {[
              {
                icon: ChartLineUp,
                text: "Real-time MongoDB analytics & one-click Excel exports",
              },
              {
                icon: ShieldCheck,
                text: "Protected by NextAuth v5 encrypted sessions & RBAC guards",
              },
              {
                icon: LockKey,
                text: "AES-256-GCM encryption & masking for optional member PII",
              },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-white/85">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Icon className="size-4" />
                </span>
                <span className="text-xs sm:text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/55">
          © 2026 {siteConfig.organization}
        </p>
      </aside>

      {/* Right Auth Form Column (60% Dominant Calm Surface) */}
      <div className="flex flex-col bg-background lg:col-span-7">
        <header className="flex h-16 items-center justify-between px-4 sm:px-8">
          <Link href="/auth/signin" className="flex items-center gap-2.5 lg:hidden">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              AF
            </div>
            <span className="font-heading text-sm font-semibold tracking-tight">
              {siteConfig.name}
            </span>
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center p-4 sm:p-8">
          {children}
        </main>

        <footer className="flex items-center justify-center gap-5 pb-6 text-xs text-muted-foreground">
          <Link
            href={siteConfig.links.privacy}
            className="hover:text-primary hover:underline"
          >
            Privacy Policy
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
            Account Deletion
          </Link>
        </footer>
      </div>
    </div>
  );
}
