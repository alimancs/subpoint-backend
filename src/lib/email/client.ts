import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { env } from "../../config/env.config";
import { BRAND, escapeHtml, renderEmailLayout } from "./layout";

let cached: Transporter | undefined;

export function getTransporter(): Transporter {
  if (cached) return cached;

  cached = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
    pool: true,          // reuse connections across sends
    maxConnections: 3,
    maxMessages: 100,
  });

  return cached;
}

export interface SendEmailServiceParams {
  to: string;
  title: string;
  text: string;
  htmlContent?: string;
}

export interface EmailServiceResult {
  success: boolean;
  message: string;
}

function renderPlainEmail(title: string, text: string): string {
  return renderEmailLayout(
    title,
    `<h1 style="margin:0 0 20px; font-size:22px; line-height:1.35; font-weight:600; color:${BRAND.primary};">${escapeHtml(title)}</h1>
    <p style="margin:0; font-size:15px; line-height:1.7; color:${BRAND.muted}; white-space:pre-line;">${escapeHtml(text)}</p>`,
  );
}

export async function sendEmailService({
  to,
  title,
  text,
  htmlContent,
}: SendEmailServiceParams): Promise<EmailServiceResult> {
  try {
    await getTransporter().sendMail({
      from: `"Subpoint" <${env.EMAIL_FROM}>`,
      to,
      subject: title,
      text,
      html: htmlContent ?? renderPlainEmail(title, text),
    });

    console.info(`Email sent successfully to ${to}`);
    return { success: true, message: "Email sent successfully" };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Failed to send email:", message);
    return { success: false, message: "Failed to send email" };
  }
}

export type OtpPurpose =
  | "signup"
  | "password-reset"
  | "email-change"
  | "password-change"
  | "delete-account";

export interface SendOtpEmailParams {
  otp: string;
  email: string;
  purpose: OtpPurpose;
}

const purposeConfig: Record<
  OtpPurpose,
  { subject: string; heading: string; intro: string; action: string }
> = {
  signup: {
    subject: "Verify your Subpoint account",
    heading: "Welcome to Subpoint",
    intro: "You are one step away from setting up your account.",
    action: "verify your email address",
  },
  "password-reset": {
    subject: "Reset your Subpoint password",
    heading: "Reset your password",
    intro: "We received a request to reset the password on your account.",
    action: "reset your password",
  },
  "email-change": {
    subject: "Confirm your new email address",
    heading: "Confirm your new email",
    intro: "You recently asked to update the email address on your Subpoint account.",
    action: "confirm your new email address",
  },
  "password-change": {
    subject: "Verify your identity to change your password",
    heading: "Verify it is you",
    intro: "You recently asked to change the password on your Subpoint account.",
    action: "verify your identity and change your password",
  },
  "delete-account": {
    subject: "Confirm your Subpoint account deletion",
    heading: "Confirm account deletion",
    intro: "You recently requested to permanently delete your Subpoint account.",
    action: "verify your identity and confirm account deletion",
  },
};

function renderOtpHtml(otp: string, purpose: OtpPurpose): string {
  const config = purposeConfig[purpose];
  const body = `
    <h1 style="margin:0 0 20px; font-size:22px; line-height:1.3; color:${BRAND.text};">
      ${config.heading}
    </h1>
    <p style="margin:0 0 20px; font-size:15px; line-height:1.6; color:${BRAND.muted};">
      ${config.intro} Enter this code to ${config.action}. The code expires in
      <strong style="color:${BRAND.text};">10 minutes</strong>.
    </p>
    <p style="margin:0 0 20px; font-size:30px; line-height:1.6; color:${BRAND.text}; font-weight:700; letter-spacing:4px;">
      ${escapeHtml(otp)}
    </p>
    <p style="margin:0; font-size:13px; line-height:1.6; color:${BRAND.muted};">
      If you did not request this, you can safely ignore this email. Never share this code with anyone.
    </p>`;

  return renderEmailLayout(config.subject, body);
}

function renderOtpText(otp: string, purpose: OtpPurpose): string {
  const config = purposeConfig[purpose];

  return `${config.heading}

${config.intro}
Use the code below to ${config.action}:

${otp}

This code expires in 10 minutes. Never share it with anyone.
If you did not request this, you can safely ignore this email.

The Subpoint Team`;
}

export async function sendOtpEmailService({
  otp,
  email,
  purpose,
}: SendOtpEmailParams): Promise<EmailServiceResult> {
  const config = purposeConfig[purpose];
  const result = await sendEmailService({
    to: email,
    title: config.subject,
    text: renderOtpText(otp, purpose),
    htmlContent: renderOtpHtml(otp, purpose),
  });

  if (!result.success) {
    console.warn(`OTP email (${purpose}) failed to send to ${email}`);
    return { success: false, message: `OTP email for ${purpose} not sent` };
  }

  return { success: true, message: `OTP email for ${purpose} sent successfully` };
}

export type KycStatus = "approved" | "rejected";

export interface SendKycStatusEmailParams {
  email: string;
  name: string;
  status: KycStatus;
  reason?: string;
  actionUrl?: string;
}

const kycStatusConfig: Record<
  KycStatus,
  { subject: string; heading: string; accentColor: string; ctaLabel: string }
> = {
  approved: {
    subject: "Your Subpoint identity verification was approved",
    heading: "You are verified",
    accentColor: BRAND.success,
    ctaLabel: "Go to your account",
  },
  rejected: {
    subject: "Action needed: your Subpoint identity verification",
    heading: "We could not verify your account",
    accentColor: BRAND.danger,
    ctaLabel: "Review your documents",
  },
};

function renderKycHtml(params: SendKycStatusEmailParams): string {
  const { name, status, reason, actionUrl } = params;
  const config = kycStatusConfig[status];
  const safeName = escapeHtml(name);
  const safeReason = escapeHtml(
    reason ?? "The submitted documents did not meet our verification requirements.",
  );
  const body =
    status === "approved"
      ? `
        <h1 style="margin:0 0 12px; font-size:22px; line-height:1.3; color:${BRAND.text};">
          ${config.heading}
        </h1>
        <p style="margin:0 0 24px; font-size:15px; line-height:1.6; color:${BRAND.muted};">
          Hi ${safeName}, your identity verification has been approved. You can now access
          the verified features available to your Subpoint account.
        </p>`
      : `
        <h1 style="margin:0 0 12px; font-size:22px; line-height:1.3; color:${BRAND.text};">
          ${config.heading}
        </h1>
        <p style="margin:0 0 20px; font-size:15px; line-height:1.6; color:${BRAND.muted};">
          Hi ${safeName}, we reviewed the documents you submitted and were unable to verify
          your identity this time.
        </p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#FEF2F2; border:1px solid #FECACA; border-radius:10px; padding:16px; margin-bottom:24px;">
          <tr>
            <td style="font-size:13px; line-height:1.6; color:#7F1D1D;">
              <strong>Reason:</strong> ${safeReason}
            </td>
          </tr>
        </table>
        <p style="margin:0 0 24px; font-size:15px; line-height:1.6; color:${BRAND.text};">
          Please review and resubmit your documents.
        </p>`;

  const action = actionUrl
    ? `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 8px;">
         <tr>
           <td style="border-radius:8px; background-color:${config.accentColor};">
             <a href="${escapeHtml(actionUrl)}" style="display:inline-block; padding:12px 28px; font-size:14px; font-weight:600; color:#FFFFFF; text-decoration:none;">
               ${config.ctaLabel}
             </a>
           </td>
         </tr>
       </table>`
    : "";

  return renderEmailLayout(config.subject, `${body}${action}`);
}

function renderKycText(params: SendKycStatusEmailParams): string {
  const { name, status, reason, actionUrl } = params;
  const config = kycStatusConfig[status];

  if (status === "approved") {
    return `${config.heading}

Hi ${name}, your identity verification has been approved. You can now access the verified features available to your Subpoint account.
${actionUrl ? `\n${config.ctaLabel}: ${actionUrl}\n` : ""}
The Subpoint Team`;
  }

  return `${config.heading}

Hi ${name}, we reviewed the documents you submitted and were unable to verify your identity this time.

Reason: ${reason ?? "The submitted documents did not meet our verification requirements."}

Please review and resubmit your documents.
${actionUrl ? `\n${config.ctaLabel}: ${actionUrl}\n` : ""}
The Subpoint Team`;
}

export async function sendKycStatusEmailService(
  params: SendKycStatusEmailParams,
): Promise<EmailServiceResult> {
  const config = kycStatusConfig[params.status];
  const result = await sendEmailService({
    to: params.email,
    title: config.subject,
    text: renderKycText(params),
    htmlContent: renderKycHtml(params),
  });

  if (!result.success) {
    console.warn(`KYC ${params.status} email failed to send to ${params.email}`);
    return { success: false, message: `KYC ${params.status} email not sent` };
  }

  return {
    success: true,
    message: `KYC ${params.status} email sent successfully`,
  };
}

/** Call once at server startup (not per-request). Returns true if SMTP handshake succeeds. */
export async function verifyEmailConnection(): Promise<boolean> {
  try {
    await getTransporter().verify();
    console.log("✅ Email server is ready");
    return true;
  } catch (err) {
    console.error("❌ Email server connection failed:", err);
    return false;
  }
}