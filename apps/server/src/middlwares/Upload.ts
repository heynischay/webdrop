import type { Request, Response, NextFunction } from "express";
import { nanoid } from "nanoid";
import busboy from "busboy";
import {
  createDropDir,
  dropDirPath,
  delDropDir,
} from "../filesystem/directory.js";
import type { FileFields } from "../types/body.js";
import { pipeline } from "stream/promises";
import fs from "fs";
import path from "path";
import { httpStatus } from "../types/enums.js";
import { appError } from "../utils/appError.js";

export const uploadFile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const headers = req.headers["content-type"];
    const dropId = nanoid(12);
    const truncatedFiles: boolean[] = [];
    let totalFiles = 0;
    if (headers?.includes("multipart/form-data")) {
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
        console.log("Feilds", body);
      });

      // writing file to disk
      bb.on("file", async (fieldName, file, info) => {
        const { encoding, filename, mimeType } = info;
        const fileId = nanoid(6); // dropId/fileId
        totalFiles += 1;

        fileFields.push({
          fileId,
          fileName: filename ?? "",
          fileType: mimeType,
        });

        file.on("limit", () => {
          // if limit is reached

          truncatedFiles.push(true);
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

      await pipeline(req, bb);
      await Promise.all(jobs);

      if (truncatedFiles.length > 0) {
        await delDropDir(dropId);
        throw new appError(httpStatus.TooLarge, "payload too large");
      }

      // sending file related info to controller
      req.files = {
        dropId,
        fileFields,
        totalFiles,
      };
      // populating body from multipart fields to pass ahead
      req.body = body;
    }

    next();
  } catch (error) {
    if (error instanceof appError) {
      return next(error);
    }

    return next(
      new appError(
        httpStatus.BadRequest,
        "file upload failed please try agian",
      ),
    );
  }
};
