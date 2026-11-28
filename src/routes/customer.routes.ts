import { Router } from "express";
import {
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "../controllers/customer.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { customerUpdateSchema } from "../validations";

const router = Router();

router.get("/", authenticateAdmin, getCustomers);
router.get("/:id", authenticateAdmin, getCustomerById);
router.patch("/:id", authenticateAdmin, validate(customerUpdateSchema), updateCustomer);
router.delete("/:id", authenticateAdmin, deleteCustomer);

export default router;
