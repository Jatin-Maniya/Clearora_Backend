import { Router } from "express";
import authRoutes from "./auth.routes";
import customerRoutes from "./customer.routes";
import serviceRoutes from "./service.routes";
import quoteRoutes from "./quote.routes";
import bookingRoutes from "./booking.routes";
import reviewRoutes from "./review.routes";
import contactRoutes from "./contact.routes";
import dashboardRoutes from "./dashboard.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/customers", customerRoutes);
router.use("/services", serviceRoutes);
router.use("/quotes", quoteRoutes);
router.use("/bookings", bookingRoutes);
router.use("/reviews", reviewRoutes);
router.use("/contacts", contactRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
