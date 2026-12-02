import type { Request, Response, NextFunction } from "express";

export const unknownRouteHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  return res.status(404).json({ success: false, message: "404 not found" });
};
