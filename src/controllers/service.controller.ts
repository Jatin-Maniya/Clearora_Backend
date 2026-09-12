import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";

export const getServices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const services = await prisma.service.findMany({
      where: { is_active: true },
      orderBy: { created_at: "asc" }
    });

    res.status(200).json({
      success: true,
      data: services
    });
  } catch (error) {
    next(error);
  }
};

export const createService = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const service = await prisma.service.create({
      data: req.body
    });

    res.status(201).json({
      success: true,
      data: service
    });
  } catch (error) {
    next(error);
  }
};

export const updateService = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const service = await prisma.service.update({
      where: { id: id as string },
      data: req.body
    });

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (error) {
    next(error);
  }
};

export const deleteService = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await prisma.service.delete({
      where: { id: id as string }
    });

    res.status(200).json({
      success: true,
      data: { message: "Service deleted successfully" }
    });
  } catch (error) {
    next(error);
  }
};
