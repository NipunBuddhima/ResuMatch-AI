import { once } from "node:events";

import {
  createTestApp,
} from "../helpers/testApp.js";

async function main() {
  const context = await createTestApp(
    "http://127.0.0.1:5174",
  );

  try {
    const server = context.app.listen(
      5051,
      "127.0.0.1",
    );

    await once(server, "listening");

    console.log(
      "E2E test server running at http://127.0.0.1:5051",
    );

    let shuttingDown = false;

    const shutdown = async () => {
      if (shuttingDown) return;

      shuttingDown = true;

      try {
        await new Promise<void>((resolve) => {
          server.close(() => resolve());
        });

        await context.stop();

        process.exit(0);
      } catch (error) {
        console.error(
          "E2E shutdown failed:",
          error,
        );

        process.exit(1);
      }
    };

    process.once("SIGINT", () => {
      void shutdown();
    });

    process.once("SIGTERM", () => {
      void shutdown();
    });
  } catch (error) {
    await context.stop();
    throw error;
  }
}

main().catch((error) => {
  console.error("E2E server failed:", error);
  process.exit(1);
});