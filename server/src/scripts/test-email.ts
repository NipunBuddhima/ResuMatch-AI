import { env } from "../config/env.js";

import {
  sendNotificationEmail,
} from "../services/email.service.js";

async function main() {
  if (
    !env.SMTP_HOST ||
    !env.SMTP_USER ||
    !env.SMTP_PASS ||
    !env.EMAIL_FROM
  ) {
    throw new Error(
      "SMTP configuration is incomplete. Check your .env file.",
    );
  }

  const recipient =
    process.argv[2] || env.SMTP_USER;

  console.log("Testing ResuMatch AI email service...");

  await sendNotificationEmail(
    recipient,
    "Email Configuration Successful",
    "This is a test email from ResuMatch AI. Your SMTP email service is working.",
  );

  console.log("Email send request completed.");
  console.log("Check the recipient's inbox and spam folder.");
}

main().catch((error) => {
  console.error("Email test failed:", error);
  process.exitCode = 1;
});