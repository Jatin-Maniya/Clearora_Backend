import { Router } from "express";
import { createQuote, getQuotes, updateQuoteStatus } from "../controllers/quote.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { quoteSchema } from "../validations";

const router = Router();

router.post("/", validate(quoteSchema), createQuote);
router.get("/", authenticateAdmin, getQuotes);
router.patch("/:id/status", authenticateAdmin, updateQuoteStatus);

export default router;
