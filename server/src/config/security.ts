import { env } from "./env.js";

const clientUrl = new URL(env.CLIENT_URL);

if (
  !["http:", "https:"].includes(clientUrl.protocol) ||
  clientUrl.username ||
  clientUrl.password ||
  clientUrl.pathname !== "/" ||
  clientUrl.search ||
  clientUrl.hash
) {
  throw new Error(
    "CLIENT_URL must be a valid frontend origin"
  );
}

export const clientOrigin = clientUrl.origin;

export const isProduction =
  env.NODE_ENV === "production";

export const validateProductionConfig = () => {
  if (!isProduction) {
    return;
  }

  if (clientUrl.protocol !== "https:") {
    throw new Error(
      "Production CLIENT_URL must use HTTPS"
    );
  }

  if (
    Buffer.byteLength(env.JWT_SECRET, "utf8") < 32
  ) {
    throw new Error(
      "Production JWT_SECRET must be at least 32 bytes"
    );
  }

  if (
    !env.SMTP_HOST ||
    !env.SMTP_USER ||
    !env.SMTP_PASS ||
    !env.EMAIL_FROM
  ) {
    throw new Error(
      "Production SMTP configuration is incomplete"
    );
  }
};