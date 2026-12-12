import { Router } from "express";
import {
  createDropSchema,
  passwordSchema,
  readDropSchema,
} from "../zod/drop.schema.js";
import { asyncWrapper } from "../utils/asyncWrapper.js";
import { validate } from "../middlwares/Validate.js";
import {
  createDropController,
  readDropController,
  readLockedDropController,
} from "../controllers/drop.controller.js";
import { uploadFile } from "../middlwares/Upload.js";
const dropRouter: Router = Router();

// create a drop (text / file)
dropRouter.post(
  "/drops",
  uploadFile,
  validate(createDropSchema),
  asyncWrapper(createDropController),
);

// read a drop
dropRouter.get(
  "/drops/:dropId",
  validate(readDropSchema, "params"),
  asyncWrapper(readDropController),
);

// read protected Drop
dropRouter.post(
  "/drops/:dropId/unlock",
  validate(readDropSchema, "params"),
  validate(passwordSchema),
  asyncWrapper(readLockedDropController),
);

// stream the original file drop
/*
dropRouter.get(
  "/drops/:dropId/files/:fileId",
  validate(readDropSchema, "params"),
  asyncWrapper(streamFileService),
);
*/

// stream all files as zip
/*
dropRouter.get(
  "/drops/:dropId/zip",
  validate(readDropSchema,"params"),
  asyncWrapper(streamZipService),
);
*/

// early delete the drop

/*
dropRouter.delete(
  "/drops/:dropId/",
  validate(readDropSchema, "params"),
  asyncWrapper(delDrop),
);
*/

export default dropRouter;
