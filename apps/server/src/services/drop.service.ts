import type { Drop, FileFields } from "../types/body.js";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";
import { redisRepo } from "../repositories/redis.repository.js";
import { appError } from "../utils/appError.js";
import { httpStatus } from "../types/enums.js";

// text drop service
export const createTextDropService = async (drop: Drop) => {
  const hashedPass = drop.password ? await bcrypt.hash(drop.password, 8) : null;
  drop.password = hashedPass;

  const dropId = nanoid(12);
  await redisRepo.setDrop(JSON.stringify(drop), dropId, Number(drop.expiry));

  // return a link to the drop later
  return dropId;
};

export const createFileDropService = async (
  dropId: string,
  drop: Drop,
  fields: FileFields[],
) => {
  const hashedPass = drop.password ? await bcrypt.hash(drop.password, 8) : null;
  drop.password = hashedPass;

  const result = { ...drop, ...fields };

  console.log("result", result);

  await redisRepo.setDrop(JSON.stringify(result), dropId, Number(drop.expiry));

  // return a link to the drop later
  return dropId;
};

export const readDropService = async (dropId: string) => {
  const drop = await redisRepo.getDrop(dropId);

  // handle file Drop read here
  // if(drop.type==="file"){

  // }

  if (!drop) {
    throw new appError(httpStatus.NotFound, "drop not found");
  }
  // redirect user to readDropLocked service
  if (drop.password) {
    throw new appError(
      httpStatus.Conflict,
      "drop is locked and requires a password",
    );
  }

  // if drop can be viewd more than once
  if (!drop.burnOnRead) {
    return drop;
  }

  // if burn on read
  const value = await redisRepo.getAndDelDrop(dropId);

  if (!value) {
    throw new appError(httpStatus.NotFound, "This document has been deleted");
  }

  return value;
};

export const readLockedDropService = async (
  dropId: string,
  password: string,
) => {
  const drop = await redisRepo.getDrop(dropId);

  // handle locked  file Drop read here
  // if(drop.type==="file"){

  // }

  if (!drop) {
    throw new appError(httpStatus.NotFound, "drop not found");
  }

  // redirect user to open drop page
  if (!drop.password) {
    throw new appError(httpStatus.BadRequest, "this is an open drop");
  }

  // checking password to unlock drop
  const compare = await bcrypt.compare(password, drop.password as string);

  if (!compare) {
    throw new appError(httpStatus.BadRequest, "incorrect password");
  }

  // if drop is locked and not 1 time view
  if (!drop.burnOnRead) {
    return drop;
  }

  // if burn on read
  const value = (await redisRepo.getAndDelDrop(dropId)) as Omit<
    Drop,
    "password"
  >;

  if (!value) {
    throw new appError(httpStatus.NotFound, "This document has been deleted");
  }

  return value;
};
