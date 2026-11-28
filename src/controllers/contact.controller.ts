import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";

export const createContactMessage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, phone, message } = req.body;
    const contactMessage = await prisma.contactMessage.create({
      data: {
        name,
        email,
        phone,
        message,
        status: "New",
      },
    });

    res.status(201).json({
      success: true,
      data: contactMessage,
    });
  } catch (error) {
    next(error);
  }
};

export const getContactMessages = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, search, page, limit } = req.query;

    const whereClause: any = {};
    if (status && status !== "All Statuses") {
      whereClause.status = status as string;
    }
    if (search) {
      const searchStr = search as string;
      whereClause.OR = [
        { name: { contains: searchStr, mode: "insensitive" } },
        { email: { contains: searchStr, mode: "insensitive" } },
        { phone: { contains: searchStr, mode: "insensitive" } },
        { message: { contains: searchStr, mode: "insensitive" } },
      ];
    }

    const pageNumber = page ? parseInt(page as string, 10) || 1 : undefined;
    const limitNumber = limit ? parseInt(limit as string, 10) || 10 : undefined;

    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({
        where: whereClause,
        orderBy: { created_at: "desc" },
        ...(pageNumber && limitNumber
          ? { skip: (pageNumber - 1) * limitNumber, take: limitNumber }
          : {}),
      }),
      prisma.contactMessage.count({ where: whereClause }),
    ]);

    res.status(200).json({
      success: true,
      data: messages,
      meta: {
        total,
        ...(pageNumber && limitNumber
          ? {
              pagination: {
                total,
                page: pageNumber,
                limit: limitNumber,
                totalPages: Math.ceil(total / limitNumber),
              },
            }
          : {}),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateContactMessageStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const contactMessage = await prisma.contactMessage.update({
      where: { id: id as string },
      data: { status },
    });

    res.status(200).json({
      success: true,
      data: contactMessage,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteContactMessage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await prisma.contactMessage.delete({
      where: { id: id as string },
    });

    res.status(200).json({
      success: true,
      data: { message: "Contact message deleted successfully" },
    });
  } catch (error) {
    next(error);
  }
};
