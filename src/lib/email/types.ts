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