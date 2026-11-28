import { Router } from "express";
import {
  getServices,
  getServiceBySlugOrId,
  createService,
  updateService,
  deleteService,
} from "../controllers/service.controller";
import { authenticateAdmin, optionalAuthenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { serviceSchema, serviceUpdateSchema } from "../validations";

const router = Router();

router.get("/", optionalAuthenticateAdmin, getServices);
router.get("/:slugOrId", getServiceBySlugOrId);
router.post("/", authenticateAdmin, validate(serviceSchema), createService);
router.patch("/:id", authenticateAdmin, validate(serviceUpdateSchema), updateService);
router.delete("/:id", authenticateAdmin, deleteService);

export default router;
