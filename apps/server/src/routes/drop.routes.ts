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
const dropRouter: Router = Router();

// create a drop
dropRouter.post(
  "/drops",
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

export default dropRouter;
