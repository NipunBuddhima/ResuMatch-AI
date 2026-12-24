import { randomUUID } from "node:crypto";

import type {
  RequestHandler,
} from "express";

export const requestContext: RequestHandler = (
  req,
  res,
  next
) => {
  const requestId = randomUUID();

  const start = Date.now();

  res.locals.requestId = requestId;

  res.setHeader(
    "X-Request-Id",
    requestId
  );

  res.once("finish", () => {
    const durationMs =
      Date.now() - start;

    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        event: "http_request",
        requestId,
        method: req.method,
        statusCode: res.statusCode,
        durationMs,
      })
    );
  });

  next();
};