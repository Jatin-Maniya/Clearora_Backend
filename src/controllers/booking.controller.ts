import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";

export const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customer, address, service_type, ...bookingData } = req.body;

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

    const dbAddress = await prisma.address.create({
      data: {
        customer_id: dbCustomer.id,
        postal_code: address.postal_code,
        property_type: address.property_type,
        address_details: address.address_details || address.postal_code,
      }
    });

    let service = await prisma.service.findFirst({ where: { name: service_type } });
    if (!service) {
      service = await prisma.service.create({
        data: {
          name: service_type,
          slug: service_type.toLowerCase().replace(/ /g, '-'),
          description: "Service added via Booking Request",
          base_price: 100,
          pricing_type: "hourly"
        }
      });
    }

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
    const bookings = await prisma.booking.findMany({
      include: {
        customer: true,
        address: true,
        service: true,
      },
      orderBy: { created_at: "desc" }
    });

    res.status(200).json({
      success: true,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const booking = await prisma.booking.update({
      where: { id },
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
