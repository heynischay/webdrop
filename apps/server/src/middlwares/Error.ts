import type { Request, Response, NextFunction } from "express";
import { appError } from "../utils/appError.js";
import type { ApiError } from "../types/api.js";

export const errorMiddleware = (
  err: unknown,
  req: Request,
  res: Response<ApiError>,
  next: NextFunction,
) => {
  // known errors
  if (err instanceof appError) {
    console.log(`Expected Error:${err.message}`);

    if (err.fieldErrors && Array(err.fieldErrors).length > 0) {
      return res
        .status(err.statusCode)
        .json({
          success: false,
          message: err.message,
          fieldErrors: err.fieldErrors,
        });
    }

    return res
      .status(err.statusCode)
      .json({ success: false, message: err.message });
  }

  if (err instanceof Error) {
    console.log(`Unexpected Error: ${err} ${err.stack}`);

    return res
      .status(500)
      .json({
        success: false,
        message: "Something went wrong try again later",
      });
  }
};
