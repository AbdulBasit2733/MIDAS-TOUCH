import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Card>
        <CardHeader className="space-y-2 border-b">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            A.F.E — Academy of Financial Engineering
          </p>
          <CardTitle className="font-heading text-2xl font-semibold">
            Privacy Policy
          </CardTitle>
          <p className="text-sm text-muted-foreground">Last updated: December 20, 2026</p>
        </CardHeader>
        <CardContent className="space-y-6 pt-6 text-sm leading-6 text-foreground/90">
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold">1. Information We Collect</h2>
            <p>
              We collect only the information required to deliver financial education
              sessions and tutorials: your name, email address, date of birth, gender,
              and optional contact or financial profile details you voluntarily provide
              when registering for a session.
            </p>
            <p>
              We do <strong>not</strong> access, collect, or upload your device contacts,
              call logs, SMS messages, or photo library metadata.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold">2. How We Protect Your Data</h2>
            <p>
              All data is transmitted over HTTPS/TLS. Passwords are hashed using bcrypt.
              Optional sensitive identifiers (such as Aadhar or PAN numbers, when supplied)
              are encrypted at rest using AES-256-GCM and displayed in masked form.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold">3. Data Retention &amp; Deletion</h2>
            <p>
              You may delete your account and associated session registrations at any time
              from inside the A.F.E mobile app (Profile → Delete Account) or via our public{" "}
              <Link href="/user/delete-account" className="font-medium underline">
                Account Deletion page
              </Link>
              . Deletion permanently removes your profile, registered sessions, and tokens.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold">4. Third-Party Services</h2>
            <p>
              We use trusted infrastructure providers solely to operate the service:
              MongoDB Atlas (database hosting), Cloudinary (media delivery), and SendGrid
              (transactional email verification, password reset, and registration updates).
              We never sell your personal data.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold">5. Contact</h2>
            <p>
              For privacy inquiries or data requests, contact our support team through the
              official A.F.E support email listed on the Google Play Store listing.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
