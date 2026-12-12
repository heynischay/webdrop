import type { Request, Response, NextFunction } from "express";
import z, { safeParse, treeifyError, ZodType } from "zod";
import type { ApiError } from "../types/api.js";
import { httpStatus } from "../types/enums.js";
import { appError } from "../utils/appError.js";

export const validate = (
  schema: ZodType,
  source: "params" | "query" | "body" = "body",
) => {
  return (req: Request, res: Response<ApiError>, next: NextFunction) => {
    try {
      const data = req[source];

      console.log("body in validatefn", data);
      const result = safeParse(schema, data);

      if (result.error) {
        const readableError = treeifyError(result.error);
        //@ts-ignore
        const fieldErrors = readableError.properties;

        console.log("readableError", readableError);

        return next(
          new appError(httpStatus.BadRequest, "field errors", fieldErrors),
        );
      }

      switch (source) {
        case "body":
          req.validatedBody = result.data;
          break;

        case "params":
          req.validatedParams = result.data;
          break;

        case "query":
          req.validatedQuery = result.data;
          break;
      }

      next();
    } catch (error) {
      console.log(error);
      return next(
        new appError(
          httpStatus.BadRequest,
          "Something went wrong while validating your response",
        ),
      );
    }
  };
};
