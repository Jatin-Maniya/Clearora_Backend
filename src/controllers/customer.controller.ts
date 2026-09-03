import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";

export const getCustomers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customers = await prisma.customer.findMany({
      include: {
        addresses: true,
      },
      orderBy: { created_at: "desc" }
    });

    res.status(200).json({
      success: true,
      data: customers
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        addresses: true,
        quotes: true,
        bookings: true,
      }
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
        errors: []
      });
    }

    res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
};
