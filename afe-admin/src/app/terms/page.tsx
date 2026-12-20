import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Card>
        <CardHeader className="space-y-2 border-b">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            A.F.E — Academy of Financial Engineering
          </p>
          <CardTitle className="font-heading text-2xl font-semibold">
            Terms &amp; Conditions
          </CardTitle>
          <p className="text-sm text-muted-foreground">Last updated: December 20, 2026</p>
        </CardHeader>
        <CardContent className="space-y-6 pt-6 text-sm leading-6 text-foreground/90">
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold">1. Educational Purpose</h2>
            <p>
              All sessions, tutorials, and materials provided by Academy of Financial
              Engineering (A.F.E) are strictly for educational and informational purposes.
              They do not constitute individualized legal, tax, or investment advice.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold">2. Account Responsibility</h2>
            <p>
              You are responsible for maintaining the confidentiality of your account
              credentials and for all activity conducted under your account. Users must be
              at least 13 years of age to register.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold">3. Sessions &amp; Rescheduling</h2>
            <p>
              Session registrations are subject to slot availability and prerequisite rules
              (for example, DDFPL sessions require prior attendance of a NORMAL session).
              Coupon discounts are validated by the server at registration time.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold">4. Privacy &amp; Deletion</h2>
            <p>
              Your use of A.F.E is also governed by our{" "}
              <Link href="/privacy" className="font-medium underline">
                Privacy Policy
              </Link>
              . You can request permanent account deletion at any time via the{" "}
              <Link href="/user/delete-account" className="font-medium underline">
                Account Deletion page
              </Link>
              .
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
