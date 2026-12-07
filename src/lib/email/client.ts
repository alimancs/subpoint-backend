import nodemailer from 'nodemailer';
import { env } from '../../config/env.config';

export const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export async function verifyEmailConnection() {
  try {
    await transporter.verify();
    console.log('✅ Email server is ready');
  } catch (error) {
    console.error('❌ Email server connection failed', error);
  }
}