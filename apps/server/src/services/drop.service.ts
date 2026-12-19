import type {
  Drop,
  FileDrop,
  FileFields,
  MixedDrop,
  TextDrop,
} from "../types/body.js";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";
import { redisRepo } from "../repositories/redis.repository.js";
import { appError } from "../utils/appError.js";
import { httpStatus } from "../types/enums.js";
import { downloadZipFile } from "../filesystem/download.js";
import chalk from "chalk";
import { createServerLink } from "../utils/url.js";
import { randomBytes } from "node:crypto";
import { delDropDir } from "../filesystem/directory.js";

export const createTextDropService = async (drop: TextDrop) => {
  const hashedPass = drop.password ? await bcrypt.hash(drop.password, 8) : null;
  drop.password = hashedPass;

  const dropId = nanoid(12);
  await redisRepo.setDrop(JSON.stringify(drop), dropId, Number(drop.expiry));

  // return a link to the drop later
  return createServerLink(dropId);
};

export const createFileDropService = async (
  dropId: string,
  drop: FileDrop,
  // fields: FileFields[],
  // totalFiles: number,
) => {
  const hashedPass = drop.password ? await bcrypt.hash(drop.password, 8) : null;
  drop.password = hashedPass;

  console.log("drop to be saved ", drop);

  if (drop.burnOnRead) {
    await delDropDir(dropId);
    throw new appError(
      httpStatus.BadRequest,
      "burn only supported on text drops for now",
    );
  }

  await redisRepo.setDrop(JSON.stringify(drop), dropId, Number(drop.expiry));

  // link to find drop
  return createServerLink(dropId);
};

export const readDropService = async (dropId: string) => {
  const drop = await redisRepo.getDrop(dropId);

  if (!drop) {
    throw new appError(httpStatus.NotFound, "drop not found or expired");
  }

  const { password, ...data } = drop;

  // if drop is locked
  if (password) {
    return { locked: true };
  }

  if (!drop.burnOnRead) {
    if (drop.type !== "text") {
      return {
        ...data,
        locked: false,
        downloadLink: createServerLink(dropId, "zip"),
      };
    } else {
      return { ...data, locked: false };
    }
  }

  // last case burn on read :true text :true
  // for atomicity

  const value = (await redisRepo.getAndDelDrop(dropId)) as TextDrop;

  if (!value) {
    throw new appError(httpStatus.NotFound, "This document has been deleted");
  }

  return { ...value, locked: false };
};

export const readLockedDropService = async (
  dropId: string,
  password: string,
) => {
  const drop = await redisRepo.getDrop(dropId);

  let fileToken: string | null = null;
  if (!drop) {
    throw new appError(httpStatus.NotFound, "drop not found or expired");
  }

  // edge case
  if (!drop.password) {
    console.log(chalk.red("open drop reached locked route"));
    throw new appError(httpStatus.InternalServerError, "something went wrong ");
  }

  // checking password to unlock drop
  const compare = await bcrypt.compare(password, drop.password as string);

  if (!compare) {
    throw new appError(httpStatus.BadRequest, "incorrect password");
  }

  // if drop is locked and contains files
  if (!drop.burnOnRead) {
    const { password, ...rest } = drop;

    if (drop.type !== "text") {
      fileToken = nanoid(16); // change this token later
      redisRepo.setFileToken(dropId, fileToken); // setting temp file token
      const downloadLink = createServerLink(dropId, "zip", {
        token: fileToken,
      });

      return { downloadLink, ...rest };
    } else {
      return { ...rest };
    }
  }

  // if burn on read (text only)
  const value = (await redisRepo.getAndDelDrop(dropId)) as TextDrop;

  if (!value) {
    throw new appError(httpStatus.NotFound, "This document has been deleted");
  }

  // text and burn on read true
  return { ...value };
};

//dropId/files/zip
export const streamZipService = async (
  dropId: string,
  token: string | null,
) => {
  const fileDrop = (await redisRepo.getDrop(dropId)) as FileDrop | MixedDrop;

  if (!fileDrop) {
    throw new appError(httpStatus.NotFound, "drop not found or expired");
  }

  // if fileDrop is not locked return early
  if (!fileDrop.password) {
    return fileDrop;
  }

  if (!token) {
    throw new appError(httpStatus.BadRequest, "token not found ");
  }

  const stored = await redisRepo.getFileToken(token);

  if (!stored || stored !== dropId) {
    throw new appError(httpStatus.Gone, "link is expired or incorrect ");
  }

  return fileDrop;
};
