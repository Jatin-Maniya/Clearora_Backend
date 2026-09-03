import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";

export const createContactMessage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const message = await prisma.contactMessage.create({
      data: req.body
    });

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    next(error);
  }
};

export const getContactMessages = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { created_at: "desc" }
    });

    res.status(200).json({
      success: true,
      data: messages
    });
  } catch (error) {
    next(error);
  }
};
