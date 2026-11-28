import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";
import { resolveCustomerAddressAndService } from "../services/customer.service";

export const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customer, address, service_type, ...bookingData } = req.body;

    const { dbCustomer, dbAddress, service } = await resolveCustomerAddressAndService(
      customer,
      address,
      service_type,
      "hourly",
      "Service added via Booking Request"
    );

    const booking = await prisma.booking.create({
      data: {
        customer_id: dbCustomer.id,
        address_id: dbAddress.id,
        service_id: service.id,
        ...bookingData,
      },
      include: {
        customer: true,
        address: true,
        service: true,
      }
    });

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

export const getBookings = async (req: Request, res: Response, next: NextFunction) => {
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
    const bookings = await prisma.booking.findMany({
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
    const totalCount = await prisma.booking.count({ where: whereClause });

    // Calculate Stats
    const now = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 30);
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(now.getDate() - 60);

    // Current 30 days stats
    const currentTotal = await prisma.booking.count({
      where: { created_at: { gte: thirtyDaysAgo } }
    });
    const currentUpcoming = await prisma.booking.count({
      where: { 
        created_at: { gte: thirtyDaysAgo },
        status: { in: ['New', 'Confirmed', 'Contacted', 'Quoted'] }
      }
    });
    const currentCompleted = await prisma.booking.count({
      where: { 
        created_at: { gte: thirtyDaysAgo },
        status: 'Completed'
      }
    });
    const currentCancelled = await prisma.booking.count({
      where: { 
        created_at: { gte: thirtyDaysAgo },
        status: 'Cancelled'
      }
    });

    // Previous 30 days stats
    const pastTotal = await prisma.booking.count({
      where: { created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } }
    });
    const pastUpcoming = await prisma.booking.count({
      where: { 
        created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
        status: { in: ['New', 'Confirmed', 'Contacted', 'Quoted'] }
      }
    });
    const pastCompleted = await prisma.booking.count({
      where: { 
        created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
        status: 'Completed'
      }
    });
    const pastCancelled = await prisma.booking.count({
      where: { 
        created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
        status: 'Cancelled'
      }
    });

    // Overall total counts for the big numbers
    const totalBookingsCount = await prisma.booking.count();
    const upcomingCount = await prisma.booking.count({
      where: { status: { in: ['New', 'Confirmed', 'Contacted', 'Quoted'] } }
    });
    const completedCount = await prisma.booking.count({
      where: { status: 'Completed' }
    });
    const cancelledCount = await prisma.booking.count({
      where: { status: 'Cancelled' }
    });

    const calcTrend = (current: number, past: number) => {
      if (past === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - past) / past) * 100);
    };

    const stats = {
      total: { value: totalBookingsCount, trend: calcTrend(currentTotal, pastTotal) },
      upcoming: { value: upcomingCount, trend: calcTrend(currentUpcoming, pastUpcoming) },
      completed: { value: completedCount, trend: calcTrend(currentCompleted, pastCompleted) },
      cancelled: { value: cancelledCount, trend: calcTrend(currentCancelled, pastCancelled) }
    };

    res.status(200).json({
      success: true,
      data: bookings,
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
    console.error("Error in getBookings:", error);
    next(error);
  }
};

export const updateBookingStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const booking = await prisma.booking.update({
      where: { id: id as string },
      data: { status },
    });

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const booking = await prisma.booking.findUnique({
      where: { id: id as string },
      include: {
        customer: true,
        address: true,
        service: true,
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
        errors: [],
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await prisma.booking.delete({
      where: { id: id as string },
    });

    res.status(200).json({
      success: true,
      data: { message: "Booking deleted successfully" },
    });
  } catch (error) {
    next(error);
  }
};
