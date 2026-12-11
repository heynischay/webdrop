import { redis } from "@repo/redis";
import type { Express } from "express";

export const startServer = async (app: Express, PORT: string) => {
  try {
    await redis.ping();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Redis unavailable. Server startup aborted.");
    process.exit(1);
  }
};
