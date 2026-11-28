import { z } from "zod";

export const customerSchema = z.object({
  body: z.object({
    full_name: z.string().min(2),
    phone: z.string().min(10),
    email: z.string().email(),
  }),
});

export const customerUpdateSchema = z.object({
  body: z.object({
    full_name: z.string().min(2).optional(),
    phone: z.string().min(10).optional(),
    email: z.string().email().optional(),
  }),
});

export const addressSchema = z.object({
  body: z.object({
    postal_code: z.string().min(3),
    property_type: z.string(),
    address_details: z.string().min(5),
  }),
});

export const serviceSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    slug: z.string().min(2),
    description: z.string(),
    benefits: z.array(z.string()),
    inclusions: z.array(z.string()),
    base_price: z.number().positive(),
    pricing_type: z.enum(["starting_price", "hourly", "custom", "quote_required"]),
    is_active: z.boolean().optional(),
  }),
});

export const serviceUpdateSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    slug: z.string().min(2).optional(),
    description: z.string().optional(),
    benefits: z.array(z.string()).optional(),
    inclusions: z.array(z.string()).optional(),
    base_price: z.number().positive().optional(),
    pricing_type: z.enum(["starting_price", "hourly", "custom", "quote_required"]).optional(),
    is_active: z.boolean().optional(),
  }),
});

export const quoteSchema = z.object({
  body: z.object({
    customer: z.object({
      full_name: z.string().min(2),
      email: z.string().email(),
      phone: z.string().min(10),
    }),
    address: z.object({
      postal_code: z.string().min(3),
      property_type: z.string(),
      address_details: z.string().optional(),
    }),
    service_type: z.string(),
    bedrooms: z.number().int().min(0),
    bathrooms: z.number().int().min(0),
    preferred_date: z.string().optional(),
    preferred_time: z.string().optional(),
    cleaning_frequency: z.string(),
    additional_requirements: z.string().optional(),
  }),
});

export const quoteEstimateSchema = z.object({
  body: z.object({
    service_id: z.string().optional(),
    service_type: z.string().optional(),
    property_type: z.string().min(1),
    bedrooms: z.number().int().min(0).max(20),
    bathrooms: z.number().int().min(0).max(20),
    cleaning_frequency: z.string().optional().default("One-Time"),
  }).refine((data) => Boolean(data.service_id || data.service_type), {
    message: "Either service_id or service_type is required",
  }),
});

export const quoteStatusSchema = z.object({
  body: z.object({
    status: z.enum([
      "New",
      "Pending",
      "Contacted",
      "Quoted",
      "Converted",
      "Confirmed",
      "Completed",
      "Cancelled",
    ]),
  }),
});

export const bookingSchema = quoteSchema.extend({
  body: quoteSchema.shape.body.extend({
    booking_date: z.string(),
    booking_time: z.string(),
  }),
});

export const bookingStatusSchema = z.object({
  body: z.object({
    status: z.enum([
      "New",
      "Contacted",
      "Quoted",
      "Confirmed",
      "Completed",
      "Cancelled",
    ]),
  }),
});

export const reviewSchema = z.object({
  body: z.object({
    customer_name: z.string().min(2),
    location: z.string().min(2),
    rating: z.number().int().min(1).max(5),
    review_text: z.string().min(10),
  }),
});

export const reviewUpdateSchema = z.object({
  body: z.object({
    customer_name: z.string().min(2).optional(),
    location: z.string().min(2).optional(),
    rating: z.number().int().min(1).max(5).optional(),
    review_text: z.string().min(10).optional(),
    is_approved: z.boolean().optional(),
  }),
});

export const contactMessageSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(10),
    message: z.string().min(1),
  }),
});

export const contactStatusSchema = z.object({
  body: z.object({
    status: z.enum(["New", "Read", "Replied", "Resolved", "Archived"]),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
});
