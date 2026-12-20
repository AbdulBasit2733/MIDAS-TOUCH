import { escapeHtml } from "@/lib/regex";

function wrapEmail(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:24px;background:#f4f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111827;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;border:1px solid #e5e7eb;overflow:hidden;">
    <div style="padding:20px 24px;background:#0f172a;color:#ffffff;">
      <strong style="font-size:16px;letter-spacing:0.02em;">A.F.E — Academy of Financial Engineering</strong>
    </div>
    <div style="padding:24px;line-height:1.6;font-size:14px;">
      ${bodyHtml}
    </div>
    <div style="padding:16px 24px;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">
      If you did not request this email, you can safely ignore it.
    </div>
  </div>
</body>
</html>`;
}

export function verifyEmailTemplate(verificationLink: string): string {
  const safeLink = escapeHtml(verificationLink);
  return wrapEmail(
    "Verify Your Email",
    `<h2 style="margin:0 0 12px;font-size:18px;">Verify your email address</h2>
     <p>Welcome to A.F.E. Please confirm your email address to activate your account.</p>
     <p style="margin:24px 0;"><a href="${safeLink}" style="display:inline-block;padding:10px 20px;background:#0f172a;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Verify Email</a></p>
     <p style="color:#6b7280;font-size:12px;">This link expires in 15 minutes.</p>`
  );
}

export function resetPasswordTemplate(resetLink: string): string {
  const safeLink = escapeHtml(resetLink);
  return wrapEmail(
    "Reset Your Password",
    `<h2 style="margin:0 0 12px;font-size:18px;">Password reset request</h2>
     <p>Click the button below to choose a new password for your A.F.E account.</p>
     <p style="margin:24px 0;"><a href="${safeLink}" style="display:inline-block;padding:10px 20px;background:#0f172a;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Reset Password</a></p>
     <p style="color:#6b7280;font-size:12px;">This single-use link expires in 15 minutes.</p>`
  );
}

export function accountDeletionTemplate(confirmLink: string): string {
  const safeLink = escapeHtml(confirmLink);
  return wrapEmail(
    "Confirm Account Deletion",
    `<h2 style="margin:0 0 12px;font-size:18px;">Confirm account deletion</h2>
     <p>We received a request to permanently delete your A.F.E account and associated session registrations.</p>
     <p style="margin:24px 0;"><a href="${safeLink}" style="display:inline-block;padding:10px 20px;background:#b91c1c;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Review &amp; Confirm Deletion</a></p>
     <p style="color:#6b7280;font-size:12px;">This link expires in 30 minutes. Deletion is only finalized after you confirm on the page.</p>`
  );
}

export function sessionRegistrationTemplate(params: {
  userName: string;
  sessionTitle: string;
  selectedDate: string;
  discountedPrice: number;
  isRescheduled: boolean;
}): string {
  const heading = params.isRescheduled
    ? "Your session has been rescheduled"
    : "Session registration confirmed";
  return wrapEmail(
    heading,
    `<h2 style="margin:0 0 12px;font-size:18px;">${escapeHtml(heading)}</h2>
     <p>Hi ${escapeHtml(params.userName)},</p>
     <p><strong>Session:</strong> ${escapeHtml(params.sessionTitle)}<br />
        <strong>Date:</strong> ${escapeHtml(params.selectedDate)}<br />
        <strong>Amount:</strong> ₹${escapeHtml(String(params.discountedPrice))}</p>
     <p>We look forward to seeing you there.</p>`
  );
}
