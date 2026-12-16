import type { Request, Response, NextFunction } from "express";
import { type createDropBody } from "../zod/drop.schema.js";
import type { ApiResponse } from "../types/api.js";
import type { Drop, FileDrop } from "../types/body.js";
import {
  createTextDropService,
  createFileDropService,
  readDropService,
  readLockedDropService,
} from "../services/drop.service.js";
import { downloadZipFile } from "../filesystem/download.js";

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
      req.files.totalFiles,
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

  if (drop.type === "file") {
    await downloadZipFile(dropId, drop as FileDrop, res, next);
    return;
  }

  // plain text response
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

  if (drop.type === "file") {
    await downloadZipFile(dropId, drop as FileDrop, res, next);
    return;
  }

  return res.json({
    success: true,
    message: "drop found",
    data: drop,
  });
};
