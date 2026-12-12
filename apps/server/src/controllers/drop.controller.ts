import type { Request, Response, NextFunction } from "express";
import { passwordSchema, type createDropBody } from "../zod/drop.schema.js";
import type { ApiResponse } from "../types/api.js";
import type { Drop, FileFields } from "../types/body.js";
import { pipeline } from "stream/promises";
import busboy from "busboy";
import fs from "fs";
import {
  createTextDropService,
  createFileDropService,
  readDropService,
  readLockedDropService,
} from "../services/drop.service.js";
import { nanoid } from "nanoid";
import path from "path";
import { createDropDir, dropDirPath } from "../filesystem/directory.js";
import { appError } from "../utils/appError.js";
import { httpStatus } from "../types/enums.js";

export const createDropController = async (
  req: Request,
  res: Response<ApiResponse<string>>,
  next: NextFunction,
) => {
  const data = req.validatedBody as createDropBody;
  let drop: string;

  if (data.type === "text") {
    drop = await createTextDropService(data);
  } else {
    drop = await createFileDropService(
      req.files.dropId,
      data,
      req.files.fileFields,
    );
  }

  return res.json({
    success: true,
    message: "drop created",
    data: drop,
  });
};

export const readDropController = async (
  req: Request,
  res: Response<ApiResponse<Drop>>,
  next: NextFunction,
) => {
  const dropId = req.params.dropId as string;

  const drop = await readDropService(dropId);

  console.log(drop);
  return res.json({
    success: true,
    message: "drop found",
    data: drop,
  });
};

export const readLockedDropController = async (
  req: Request,
  res: Response<ApiResponse<Omit<Drop, "password">>>,
  next: NextFunction,
) => {
  const dropId = req.params.dropId as string;
  const data = req.validatedBody as { password: string };
  const drop = await readLockedDropService(dropId, data.password);

  console.log(drop);
  return res.json({
    success: true,
    message: "drop found",
    data: drop,
  });
};
