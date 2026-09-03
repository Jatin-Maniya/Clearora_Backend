import { Router } from "express";
import { createContactMessage, getContactMessages } from "../controllers/contact.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { contactMessageSchema } from "../validations";

const router = Router();

router.post("/", validate(contactMessageSchema), createContactMessage);
router.get("/", authenticateAdmin, getContactMessages);

export default router;
