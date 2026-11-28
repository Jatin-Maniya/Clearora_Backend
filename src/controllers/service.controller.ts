import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";

export const getServices = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { all, pricing_type } = req.query;
    const includeInactive = all === "true" && req.user?.role === "Admin";

    const whereClause: any = includeInactive ? {} : { is_active: true };
    if (pricing_type) {
      whereClause.pricing_type = pricing_type as string;
    }

    const services = await prisma.service.findMany({
      where: whereClause,
      orderBy: { created_at: "asc" },
    });

    res.status(200).json({
      success: true,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

export const getServiceBySlugOrId = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const identifier = req.params.slugOrId as string;

    const service = await prisma.service.findFirst({
      where: {
        OR: [{ slug: identifier }, { id: identifier }],
      },
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
        errors: [],
      });
    }

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

export const createService = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const service = await prisma.service.create({
      data: req.body,
    });

    res.status(201).json({
      success: true,
      data: service,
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
      data: req.body,
    });

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteService = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await prisma.service.delete({
      where: { id: id as string },
    });

    res.status(200).json({
      success: true,
      data: { message: "Service deleted successfully" },
    });
  } catch (error) {
    next(error);
  }
};
