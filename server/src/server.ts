import { env } from "./config/env.js";

import app from "./app.js";
import { connectDB } from "./config/database.js";

import Analysis from "./models/Analysis.js";

const startServer = async () => {
  await connectDB();
  await Analysis.createIndexes();

  app.listen(env.PORT, () => {
    console.log(
      `Server running on port ${env.PORT}`
    );
  });
};

startServer();