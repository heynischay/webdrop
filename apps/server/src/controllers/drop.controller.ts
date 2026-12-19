import type { Request, Response, NextFunction } from "express";
import { type createDropBody } from "../zod/drop.schema.js";
import type { ApiResponse } from "../types/api.js";
import type { Drop, FileDrop, TextDrop } from "../types/body.js";
import {
  createTextDropService,
  createFileDropService,
  readDropService,
  readLockedDropService,
  streamZipService,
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
    drop = await createTextDropService(data as TextDrop);
  } else {
    drop = await createFileDropService(req.files.dropId, {
      ...data,
      fileFields: req.files.fileFields,
      totalFiles: req.files.totalFiles,
    } as FileDrop);
  }

  return res.json({
    success: true,
    message: "drop created",
    data: drop,
  });
};

export const readDropController = async (
  req: Request,
  res: Response<ApiResponse<Drop | { locked: boolean }>>,
  next: NextFunction,
) => {
  const { dropId } = req.validatedParams as { dropId: string };

  const drop = await readDropService(dropId);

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
  const { dropId } = req.validatedParams as { dropId: string };

  const { password } = req.validatedBody as { password: string };
  const drop = await readLockedDropService(dropId, password);

  return res.json({
    success: true,
    message: "drop found",
    data: drop,
  });
};

export const streamZipController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { dropId } = req.validatedParams as { dropId: string };
  const query = req.validatedQuery as { token?: string };
  const token = query.token ?? null;

  const drop = await streamZipService(dropId, token);

  // stream files to client
  await downloadZipFile(dropId, drop, res, next);
  return;
};
