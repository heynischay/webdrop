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
  const headers = req.headers["content-type"];
  let drop;
  const dropId = nanoid(12);

  if (headers?.includes("application/json")) {
    const data = req.validatedBody as createDropBody;

    drop = await createTextDropService(dropId, data);
  } else if (headers?.includes("multipart/form-data")) {
    const bb = busboy({
      headers: req.headers,
      limits: { fileSize: 5 * 1024 * 1024, fields: 5, files: 3 },
    });

    const body: Record<string, string> = {};
    const fileFields: FileFields[] = [];
    const jobs: Promise<void>[] = [];

    // creating drop directory in disk
    await createDropDir(dropId);

    // building request body
    bb.on("field", (name, val, info) => {
      body[name] = val;
      console.log(body);
    });

    // writing file to disk
    bb.on("file", async (fieldName, file, info) => {
      const { encoding, filename, mimeType } = info;
      const fileId = nanoid(6); // dropId/fileId

      fileFields.push({
        fileId,
        fileName: filename ?? "",
        fileType: mimeType,
      });

      console.log(
        `File [${fieldName}]: filename: %j, encoding: %j, mimeType: %j`,
        filename,
        encoding,
        mimeType,
      );

      const destination = path.join(dropDirPath(dropId), fileId);

      const job = pipeline(file, fs.createWriteStream(destination));

      jobs.push(job);
    });

    try {
      await pipeline(req, bb);
      await Promise.all(jobs);

      // validate body

      // saving file info in redis with expiry
      drop = await createFileDropService(
        dropId,
        body as unknown as Drop,
        fileFields,
      );
    } catch (error) {
      return next(
        new appError(
          httpStatus.BadRequest,
          "file upload failed please try agian",
        ),
      );
    }
  } else {
    return next(new appError(httpStatus.BadRequest, "unknown headers"));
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
