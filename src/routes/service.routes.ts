import { Router } from "express";
import { getServices, createService, updateService, deleteService } from "../controllers/service.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { serviceSchema } from "../validations";

const router = Router();

router.get("/", getServices); // Public access
router.post("/", authenticateAdmin, validate(serviceSchema), createService);
router.patch("/:id", authenticateAdmin, updateService); // Use partial validation in real app
router.delete("/:id", authenticateAdmin, deleteService);

export default router;
