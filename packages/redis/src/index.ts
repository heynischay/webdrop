import { Redis } from "ioredis";
import dotenv from "dotenv";
dotenv.config({ path: "../../env/server.env" });

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

console.log(process.env.REDIS_URL);
redis.on("ready", () => {
  console.log("Redis server ready to connect");
});

redis.on("error", (err) => {
  console.log("Redis Error", err);
});

export { redis };
