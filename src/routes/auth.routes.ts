import { Router } from "express";
import { login, logout, getMe } from "../controllers/auth.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { loginSchema } from "../validations";

const router = Router();

router.post("/login", validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", authenticateAdmin, getMe);

export default router;
