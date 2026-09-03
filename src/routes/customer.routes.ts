import { Router } from "express";
import { getCustomers, getCustomerById } from "../controllers/customer.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", authenticateAdmin, getCustomers);
router.get("/:id", authenticateAdmin, getCustomerById);

export default router;
