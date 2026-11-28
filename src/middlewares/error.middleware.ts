import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  const errors = err.errors || [];

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") {
      statusCode = 404;
      message = "Requested record was not found";
    } else if (err.code === "P2002") {
      statusCode = 409;
      message = "A record with this unique value already exists";
    } else if (err.code === "P2003") {
      statusCode = 400;
      message = "Invalid reference ID provided";
    }
  }

  console.error(`[Error] ${statusCode} - ${message}`);

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};
