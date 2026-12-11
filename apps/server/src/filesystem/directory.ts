import { mkdir, rm } from "node:fs/promises";
import path from "node:path";

console.log({
  cwd: process.cwd(),
  // Log each argument passed to path.join()
});
export const dropDirPath = (dropId: string) =>
  path.join(process.env.DISK_PATH!, dropId);

export const thumbsDirPath = (dropId: string) =>
  path.join(dropDirPath(dropId), "thumbs");

export const createDropDir = async (dropId: string) => {
  await mkdir(thumbsDirPath(dropId), { recursive: true });
};

export const delDropDir = async (dropId: string) => {
  await rm(dropDirPath(dropId), { recursive: true, force: true });
};
