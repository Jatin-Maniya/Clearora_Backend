import { Router } from "express";
import authRoutes from "./auth.routes";
import customerRoutes from "./customer.routes";
import serviceRoutes from "./service.routes";
import quoteRoutes from "./quote.routes";
import bookingRoutes from "./booking.routes";
import reviewRoutes from "./review.routes";
import contactRoutes from "./contact.routes";
import dashboardRoutes from "./dashboard.routes";
import { estimateQuote } from "../controllers/quote.controller";
import { validate } from "../middlewares/validate.middleware";
import { quoteEstimateSchema } from "../validations";

const router = Router();

router.use("/auth", authRoutes);
router.use("/customers", customerRoutes);
router.use("/services", serviceRoutes);
router.use("/quotes", quoteRoutes);
router.use("/bookings", bookingRoutes);
router.use("/reviews", reviewRoutes);
router.use("/contact", contactRoutes);   // Matches Proposal Section 17: POST /api/contact
router.use("/contacts", contactRoutes);  // Preserves existing /api/contacts clients
router.use("/dashboard", dashboardRoutes);
router.post("/estimate", validate(quoteEstimateSchema), estimateQuote);

export default router;
