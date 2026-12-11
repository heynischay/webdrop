import { Redis } from "ioredis";

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

redis.on("ready", () => {
  console.log("Redis server ready to connect");
});

redis.on("error", (err) => {
  console.log("Redis Error", err);
});

export { redis };
