import { Router } from "express";
import { createBooking, getBookings, updateBookingStatus } from "../controllers/booking.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { bookingSchema } from "../validations";
import { z } from "zod";

const router = Router();

const statusSchema = z.object({
  body: z.object({
    status: z.enum(["New", "Contacted", "Confirmed", "Completed", "Cancelled"])
  })
});

router.post("/", validate(bookingSchema), createBooking);
router.get("/", authenticateAdmin, getBookings);
router.patch("/:id/status", authenticateAdmin, validate(statusSchema), updateBookingStatus);

export default router;
