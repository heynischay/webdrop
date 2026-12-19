import { redis } from "@repo/redis";
import type { Drop } from "../types/body.js";
import { extractPassword } from "../utils/extractPassword.js";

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

    if (rawData) {
      const data = JSON.parse(rawData);
      return data;
    }

    return null;
  }

  async getAndDelDrop(dropId: string): Promise<Omit<Drop, "password"> | null> {
    const rawData = await this.client.getdel(`drop:${dropId}`);

    if (rawData) {
      return extractPassword(rawData);
    }

    return null;
  }

  getExpiry(dropId: string) {
    return this.client.ttl(`drop:${dropId}`);
  }

  setFileToken(dropId: string, fileToken: string) {
    return this.client.set(`unlock:${fileToken}`, dropId, "EX", 600);
  }

  getFileToken(fileToken: string) {
    return this.client.get(`unlock:${fileToken}`);
  }
}

export const redisRepo = new redisRepository(redis);
