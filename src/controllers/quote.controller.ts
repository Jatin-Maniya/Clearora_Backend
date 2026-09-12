import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";

export const createQuote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customer, address, service_type, ...quoteData } = req.body;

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
        address_details: address.address_details || address.postal_code,
      }
    });

    // 2.5 Find or create service
    let service = await prisma.service.findFirst({ where: { name: service_type } });
    if (!service) {
      service = await prisma.service.create({
        data: {
          name: service_type,
          slug: service_type.toLowerCase().replace(/ /g, '-'),
          description: "Service added via Quote Request",
          base_price: 100,
          pricing_type: "quote_required"
        }
      });
    }

    // 3. Create Quote
    const quote = await prisma.quote.create({
      data: {
        customer_id: dbCustomer.id,
        address_id: dbAddress.id,
        service_id: service.id,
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
    const { 
      page = 1, 
      limit = 10, 
      search, 
      status, 
      service, 
      startDate, 
      endDate 
    } = req.query;

    const pageNumber = parseInt(page as string, 10) || 1;
    const limitNumber = parseInt(limit as string, 10) || 10;
    const skip = (pageNumber - 1) * limitNumber;

    // Build Where Clause
    const whereClause: any = {};

    if (status && status !== "All Statuses") {
      whereClause.status = status as string;
    }

    if (service && service !== "All Services") {
      whereClause.service = {
        name: service as string
      };
    }

    if (startDate && endDate) {
      whereClause.created_at = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }

    if (search) {
      const searchStr = search as string;
      whereClause.OR = [
        { id: { contains: searchStr, mode: "insensitive" } },
        { customer: { full_name: { contains: searchStr, mode: "insensitive" } } },
        { customer: { email: { contains: searchStr, mode: "insensitive" } } },
        { customer: { phone: { contains: searchStr, mode: "insensitive" } } },
      ];
    }

    // Fetch data with pagination
    const quotes = await prisma.quote.findMany({
      where: whereClause,
      include: {
        customer: true,
        address: true,
        service: true,
      },
      orderBy: { created_at: "desc" },
      skip,
      take: limitNumber
    });

    // Count total for pagination
    const totalCount = await prisma.quote.count({ where: whereClause });

    // Calculate Stats
    const totalQuotesCount = await prisma.quote.count();
    const newRequestsCount = await prisma.quote.count({
      where: { status: 'New' }
    });
    const pendingCount = await prisma.quote.count({
      where: { status: { in: ['Pending', 'Contacted'] } }
    });
    const convertedCount = await prisma.quote.count({
      where: { status: { in: ['Converted', 'Confirmed'] } }
    });

    const stats = {
      total: { value: totalQuotesCount },
      newRequests: { value: newRequestsCount },
      pending: { value: pendingCount },
      converted: { value: convertedCount }
    };

    res.status(200).json({
      success: true,
      data: quotes,
      meta: {
        pagination: {
          total: totalCount,
          page: pageNumber,
          limit: limitNumber,
          totalPages: Math.ceil(totalCount / limitNumber)
        },
        stats
      }
    });
  } catch (error) {
    console.error("Error in getQuotes:", error);
    next(error);
  }
};

export const updateQuoteStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const quote = await prisma.quote.update({
      where: { id: id as string },
      data: { status },
    });

    res.status(200).json({
      success: true,
      data: quote
    });
  } catch (error) {
    next(error);
  }
};
