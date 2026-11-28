import { Router } from "express";
import {
  createContactMessage,
  getContactMessages,
  updateContactMessageStatus,
  deleteContactMessage,
} from "../controllers/contact.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { contactMessageSchema, contactStatusSchema } from "../validations";

const router = Router();

router.post("/", validate(contactMessageSchema), createContactMessage);
router.get("/", authenticateAdmin, getContactMessages);
router.patch("/:id/status", authenticateAdmin, validate(contactStatusSchema), updateContactMessageStatus);
router.delete("/:id", authenticateAdmin, deleteContactMessage);

export default router;
