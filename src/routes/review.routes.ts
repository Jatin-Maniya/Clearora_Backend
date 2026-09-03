import { Router } from "express";
import { createReview, getReviews, updateReview, deleteReview } from "../controllers/review.controller";
import { authenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { reviewSchema } from "../validations";

const router = Router();

router.get("/", getReviews); // Public access for approved reviews
router.post("/", validate(reviewSchema), createReview);
router.patch("/:id", authenticateAdmin, updateReview);
router.delete("/:id", authenticateAdmin, deleteReview);

export default router;
