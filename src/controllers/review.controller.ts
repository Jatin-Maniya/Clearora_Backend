import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";

export const createReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customer_name, location, rating, review_text } = req.body;
    // Public submissions always require admin approval before display (Proposal Section 11)
    const review = await prisma.review.create({
      data: {
        customer_name,
        location,
        rating,
        review_text,
        is_approved: false,
      },
    });

    res.status(201).json({
      success: true,
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

export const getReviews = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { all } = req.query;

    if (all === "true" && req.user?.role !== "Admin") {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - Admin access required to view unapproved reviews",
        errors: [],
      });
    }

    const whereClause = all === "true" ? {} : { is_approved: true };

    const reviews = await prisma.review.findMany({
      where: whereClause,
      orderBy: { review_date: "desc" },
    });

    const approvedReviews = all === "true" ? reviews.filter((r) => r.is_approved) : reviews;
    const averageRating =
      approvedReviews.length > 0
        ? Number(
            (
              approvedReviews.reduce((acc, r) => acc + r.rating, 0) /
              approvedReviews.length
            ).toFixed(1)
          )
        : 0;

    res.status(200).json({
      success: true,
      data: reviews,
      meta: {
        total: reviews.length,
        approvedCount: approvedReviews.length,
        averageRating,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const review = await prisma.review.update({
      where: { id: id as string },
      data: req.body,
    });

    res.status(200).json({
      success: true,
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

export const approveReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const isApproved = typeof req.body?.is_approved === "boolean" ? req.body.is_approved : true;

    const review = await prisma.review.update({
      where: { id: id as string },
      data: { is_approved: isApproved },
    });

    res.status(200).json({
      success: true,
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await prisma.review.delete({
      where: { id: id as string },
    });

    res.status(200).json({
      success: true,
      data: { message: "Review deleted successfully" },
    });
  } catch (error) {
    next(error);
  }
};
