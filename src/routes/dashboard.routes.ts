import { Router } from "express";
import { getDashboardData } from "../controllers/dashboard.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", authenticateAdmin, getDashboardData);

export default router;
