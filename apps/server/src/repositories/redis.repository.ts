import { redis } from "@repo/redis";
import type { Drop } from "../types/body.js";

type Client = typeof redis;

export class redisRepository {
  constructor(public client: Client) {}

  setDrop(drop: string, dropId: string, expiry: number) {
    console.log("setDrop", drop);
    return this.client.set(`drop:${dropId}`, drop, "EX", expiry);
  }

  delDrop(dropId: string) {
    return this.client.del(`drop:${dropId}`);
  }

  async getDrop(dropId: string): Promise<Drop | null> {
    const rawData = await this.client.get(`drop:${dropId}`);

    return rawData ? JSON.parse(rawData) : null;
  }

  async getAndDelDrop(dropId: string): Promise<Drop | null> {
    const rawData = await this.client.getdel(`drop:${dropId}`);

    if (rawData) {
      // returning drop without the password
      const { password, ...rest } = JSON.parse(rawData);
      return rest;
    }

    return null;
  }

  getExpiry(dropId: string) {
    this.client.ttl(`drop:${dropId}`);
  }
}

export const redisRepo = new redisRepository(redis);
