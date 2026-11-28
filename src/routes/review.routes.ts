import { Router } from "express";
import {
  createReview,
  getReviews,
  updateReview,
  approveReview,
  deleteReview,
} from "../controllers/review.controller";
import { authenticateAdmin, optionalAuthenticateAdmin } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { reviewSchema, reviewUpdateSchema } from "../validations";

const router = Router();

router.get("/", optionalAuthenticateAdmin, getReviews);
router.post("/", validate(reviewSchema), createReview);
router.patch("/:id", authenticateAdmin, validate(reviewUpdateSchema), updateReview);
router.patch("/:id/approve", authenticateAdmin, approveReview);
router.delete("/:id", authenticateAdmin, deleteReview);

export default router;
