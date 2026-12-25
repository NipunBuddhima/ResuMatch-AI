import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter =
  env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        requireTLS: env.SMTP_PORT !== 465,

        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },

         connectionTimeout: 10000,
          greetingTimeout: 10000,
          socketTimeout: 20000,
       

      
      })
    : null;

const sendEmail = async (
  email: string,
  subject: string,
  text: string
) => {
  if (!transporter) {
    if (env.NODE_ENV !== "production") {
      console.log("Development email:", {
        email,
        subject,
        text,
      });

      return;
    }

    throw new Error("Email service is unavailable");
  }

  await transporter.sendMail({
    from: env.EMAIL_FROM,
    to: email,
    subject,
    text,
  });
};

export const sendVerificationEmail = async (
  email: string,
  token: string
) => {
  const url =
    `${env.CLIENT_URL}/verify-email#token=${token}`;

  await sendEmail(
    email,
    "Verify your email - ResuMatch AI",
    `Welcome to ResuMatch AI!\n\n` +
      `Verify your email using this link:\n${url}\n\n` +
      `This link expires in 24 hours.`
  );
};

export const sendResetPasswordEmail = async (
  email: string,
  token: string
) => {
  const url =
    `${env.CLIENT_URL}/reset-password#token=${token}`;

  await sendEmail(
    email,
    "Reset your password - ResuMatch AI",
    `You requested a password reset.\n\n` +
      `Reset your password using this link:\n${url}\n\n` +
      `This link expires in 30 minutes.\n` +
      `Ignore this email if you did not request it.`
  );
};

export const sendNotificationEmail = async (
  email: string,
  title: string,
  message: string
) => {
  await sendEmail(
    email,
    `ResuMatch AI - ${title}`,
    [
      title,
      "",
      message,
      "",
      "Sign in to ResuMatch AI to view your dashboard.",
      "",
      "You can disable activity emails in your account settings.",
      "",
      "ResuMatch AI Team",
    ].join("\n")
  );
};