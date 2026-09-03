import { z } from "zod";

export const customerSchema = z.object({
  body: z.object({
    full_name: z.string().min(2),
    phone: z.string().min(10),
    email: z.string().email(),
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
    slug: z.string(),
    description: z.string(),
    benefits: z.array(z.string()),
    inclusions: z.array(z.string()),
    base_price: z.number().positive(),
    pricing_type: z.enum(["starting_price", "hourly", "custom", "quote_required"]),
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
      address_details: z.string().min(5),
    }),
    service_id: z.string().uuid(),
    bedrooms: z.number().int().min(0),
    bathrooms: z.number().int().min(0),
    preferred_date: z.string().optional(),
    preferred_time: z.string().optional(),
    cleaning_frequency: z.string(),
    additional_requirements: z.string().optional(),
  }),
});

export const bookingSchema = quoteSchema.extend({
  body: quoteSchema.shape.body.extend({
    booking_date: z.string(),
    booking_time: z.string(),
  }),
});

export const reviewSchema = z.object({
  body: z.object({
    customer_name: z.string().min(2),
    location: z.string(),
    rating: z.number().int().min(1).max(5),
    review_text: z.string().min(10),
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

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
});
