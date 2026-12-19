import fs from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { ZipArchive } from "archiver";
import { dropDirPath } from "./directory.js";
import type { FileDrop, MixedDrop } from "../types/body.js";
import type { NextFunction, Response } from "express";
import { appError } from "../utils/appError.js";
import { httpStatus } from "../types/enums.js";
import path from "node:path";

export const downloadZipFile = async (
  dropId: string,
  drop: FileDrop | MixedDrop,
  res: Response,
  next: NextFunction,
) => {
  try {
    const source = dropDirPath(dropId);

    // Verify the folder exists before sending download headers
    await fs.access(source);

    // creating a transform Stream per drop
    const archive = new ZipArchive({ zlib: { level: 6 } });

    const zipName = `${dropId}.zip`;

    res.set({
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${zipName}"`,
    });

    // pipeline started before finalize
    const streamPipeline = pipeline(archive, res);

    // restoring original fileNames to the zipfile
    drop.fileFields.forEach((file) => {
      const filePath = path.join(source, file.fileId);
      archive.file(filePath, { name: file.fileName });
    });

    await Promise.all([archive.finalize(), streamPipeline]);

    // cleanup for deleting files from burned drop

    // if (drop.burnOnRead) {
    //   await delDropDir(dropId);
    //   console.log(chalk.green(`Drop ${dropId} deleted with files`));
    // }
  } catch (error) {
    console.log("Archive Error", error);

    return next(
      new appError(
        httpStatus.BadRequest,
        "Could not send file please try again",
      ),
    );
  }
};
