import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";

export const createQuote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customer, address, ...quoteData } = req.body;

    // 1. Find or create customer
    let dbCustomer = await prisma.customer.findUnique({
      where: { email: customer.email }
    });

    if (!dbCustomer) {
      dbCustomer = await prisma.customer.create({
        data: {
          full_name: customer.full_name,
          email: customer.email,
          phone: customer.phone,
        }
      });
    }

    // 2. Create address for customer
    const dbAddress = await prisma.address.create({
      data: {
        customer_id: dbCustomer.id,
        postal_code: address.postal_code,
        property_type: address.property_type,
        address_details: address.address_details,
      }
    });

    // 3. Create Quote
    const quote = await prisma.quote.create({
      data: {
        customer_id: dbCustomer.id,
        address_id: dbAddress.id,
        ...quoteData,
      },
      include: {
        customer: true,
        address: true,
        service: true,
      }
    });

    res.status(201).json({
      success: true,
      data: quote
    });
  } catch (error) {
    next(error);
  }
};

export const getQuotes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const quotes = await prisma.quote.findMany({
      include: {
        customer: true,
        address: true,
        service: true,
      },
      orderBy: { created_at: "desc" }
    });

    res.status(200).json({
      success: true,
      data: quotes
    });
  } catch (error) {
    next(error);
  }
};
