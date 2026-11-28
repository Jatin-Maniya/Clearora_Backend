import { Router } from "express";
import {
  estimateQuote,
  createQuote,
  getQuotes,
  getQuoteById,
  updateQuoteStatus,
  deleteQuote,
} from "../controllers/quote.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { quoteSchema, quoteEstimateSchema, quoteStatusSchema } from "../validations";

const router = Router();

router.post("/estimate", validate(quoteEstimateSchema), estimateQuote);
router.post("/", validate(quoteSchema), createQuote);
router.get("/", authenticateAdmin, getQuotes);
router.get("/:id", authenticateAdmin, getQuoteById);
router.patch("/:id/status", authenticateAdmin, validate(quoteStatusSchema), updateQuoteStatus);
router.delete("/:id", authenticateAdmin, deleteQuote);

export default router;
