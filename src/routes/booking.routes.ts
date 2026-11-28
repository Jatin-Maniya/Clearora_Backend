import { Router } from "express";
import {
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  deleteBooking,
} from "../controllers/booking.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { bookingSchema, bookingStatusSchema } from "../validations";

const router = Router();

router.post("/", validate(bookingSchema), createBooking);
router.get("/", authenticateAdmin, getBookings);
router.get("/:id", authenticateAdmin, getBookingById);
router.patch("/:id/status", authenticateAdmin, validate(bookingStatusSchema), updateBookingStatus);
router.delete("/:id", authenticateAdmin, deleteBooking);

export default router;
