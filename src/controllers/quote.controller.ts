import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";
import { resolveCustomerAddressAndService } from "../services/customer.service";

const FREQUENCY_DISCOUNTS: Record<string, number> = {
  weekly: 15,
  biweekly: 10,
  "bi-weekly": 10,
  monthly: 5,
};

export const estimateQuote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      service_id,
      service_type,
      property_type,
      bedrooms = 0,
      bathrooms = 0,
      cleaning_frequency = "One-Time",
    } = req.body;

    const service = await prisma.service.findFirst({
      where: service_id
        ? { id: service_id }
        : {
            OR: [
              { name: { equals: service_type, mode: "insensitive" } },
              { slug: String(service_type).toLowerCase().replace(/[^a-z0-9]+/g, "-") },
            ],
          },
    });

    const serviceName = service?.name || service_type || "Regular Cleaning";
    const lowerService = serviceName.toLowerCase();
    const lowerProperty = String(property_type).toLowerCase();

    let baseHours = 2.0;
    if (lowerService.includes("deep") || lowerService.includes("move")) {
      baseHours = 3.0;
    } else if (lowerService.includes("commercial") || lowerService.includes("office")) {
      baseHours = 3.5;
    }

    const propertyHours =
      lowerProperty.includes("house") || lowerProperty.includes("villa") || lowerProperty.includes("townhouse")
        ? 0.5
        : lowerProperty.includes("commercial") || lowerProperty.includes("office")
        ? 1.0
        : 0;

    const estimatedHours = Number(
      (baseHours + bedrooms * 0.5 + bathrooms * 0.5 + propertyHours).toFixed(1)
    );

    const freqKey = String(cleaning_frequency).toLowerCase().trim();
    const discountPercent = FREQUENCY_DISCOUNTS[freqKey] || 0;
    const discountMultiplier = 1 - discountPercent / 100;

    const basePrice = service?.base_price ?? 120;
    const pricingType = service?.pricing_type ?? "starting_price";
    const requiresCustomQuote = pricingType === "custom" || pricingType === "quote_required";

    const rawPrice =
      pricingType === "hourly"
        ? basePrice * estimatedHours
        : basePrice + bedrooms * 20 + bathrooms * 15 + (propertyHours > 0 ? 25 : 0);

    const discountedPrice = rawPrice * discountMultiplier;
    const estimatedPriceMin = Math.round(discountedPrice);
    const estimatedPriceMax = Math.round(discountedPrice * 1.2);

    res.status(200).json({
      success: true,
      data: {
        service: service
          ? { id: service.id, name: service.name, slug: service.slug, pricing_type: service.pricing_type, base_price: service.base_price }
          : { name: serviceName, pricing_type: pricingType, base_price: basePrice },
        property_type,
        bedrooms,
        bathrooms,
        cleaning_frequency,
        estimated_hours: estimatedHours,
        frequency_discount_percent: discountPercent,
        estimated_price_min: estimatedPriceMin,
        estimated_price_max: estimatedPriceMax,
        requires_custom_quote: requiresCustomQuote,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createQuote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customer, address, service_type, ...quoteData } = req.body;

    const { dbCustomer, dbAddress, service } = await resolveCustomerAddressAndService(
      customer,
      address,
      service_type,
      "quote_required",
      "Service added via Quote Request"
    );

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

    const existingQuote = await prisma.quote.findUnique({
      where: { id: id as string },
    });

    if (!existingQuote) {
      return res.status(404).json({
        success: false,
        message: "Quote not found",
        errors: [],
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const quote = await tx.quote.update({
        where: { id: id as string },
        data: { status },
        include: {
          customer: true,
          address: true,
          service: true,
        },
      });

      let booking = null;

      if (status === "Converted") {
        const bookingDate =
          existingQuote.preferred_date && existingQuote.preferred_date.trim() !== ""
            ? existingQuote.preferred_date
            : new Date().toISOString().split("T")[0];
        const bookingTime =
          existingQuote.preferred_time && existingQuote.preferred_time.trim() !== ""
            ? existingQuote.preferred_time
            : "Flexible";

        booking = await tx.booking.findFirst({
          where: {
            customer_id: existingQuote.customer_id,
            address_id: existingQuote.address_id,
            service_id: existingQuote.service_id,
            booking_date: bookingDate,
            booking_time: bookingTime,
          },
          include: {
            customer: true,
            address: true,
            service: true,
          },
        });

        if (!booking) {
          booking = await tx.booking.create({
            data: {
              customer_id: existingQuote.customer_id,
              address_id: existingQuote.address_id,
              service_id: existingQuote.service_id,
              bedrooms: existingQuote.bedrooms,
              bathrooms: existingQuote.bathrooms,
              booking_date: bookingDate,
              booking_time: bookingTime,
              cleaning_frequency: existingQuote.cleaning_frequency,
              additional_requirements: existingQuote.additional_requirements,
              status: "Confirmed",
            },
            include: {
              customer: true,
              address: true,
              service: true,
            },
          });
        }
      }

      return { quote, booking };
    });

    res.status(200).json({
      success: true,
      data: result.quote,
      ...(result.booking ? { booking: result.booking } : {}),
    });
  } catch (error) {
    next(error);
  }
};

export const getQuoteById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const quote = await prisma.quote.findUnique({
      where: { id: id as string },
      include: {
        customer: true,
        address: true,
        service: true,
      },
    });

    if (!quote) {
      return res.status(404).json({
        success: false,
        message: "Quote not found",
        errors: [],
      });
    }

    res.status(200).json({
      success: true,
      data: quote,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteQuote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await prisma.quote.delete({
      where: { id: id as string },
    });

    res.status(200).json({
      success: true,
      data: { message: "Quote deleted successfully" },
    });
  } catch (error) {
    next(error);
  }
};
