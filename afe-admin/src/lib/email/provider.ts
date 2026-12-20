import sgMail from "@sendgrid/mail";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
}

export interface EmailProvider {
  send(message: EmailMessage): Promise<void>;
}

let sendGridReady = false;

class SendGridEmailProvider implements EmailProvider {
  async send(message: EmailMessage): Promise<void> {
    const apiKey = process.env.SENDGRID_API_KEY;
    const from = process.env.SENDGRID_VERIFIED_SENDER;
    if (!apiKey || !from) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[EMAIL_SKIPPED_DEV] to=${message.to} subject="${message.subject}"`);
        return;
      }
      throw new Error("SendGrid is not configured (SENDGRID_API_KEY / SENDGRID_VERIFIED_SENDER).");
    }

    if (!sendGridReady) {
      sgMail.setApiKey(apiKey);
      sendGridReady = true;
    }

    await sgMail.send({
      to: message.to,
      from,
      replyTo: process.env.SENDGRID_REPLY_TO || from,
      subject: message.subject,
      html: message.html,
    });
  }
}

export const emailProvider: EmailProvider = new SendGridEmailProvider();

export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  await emailProvider.send({ to, subject, html });
}
