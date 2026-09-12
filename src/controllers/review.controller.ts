import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";

export const createReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const review = await prisma.review.create({
      data: req.body
    });

    res.status(201).json({
      success: true,
      data: review
    });
  } catch (error) {
    next(error);
  }
};

export const getReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { all } = req.query;
    
    // If 'all' is not provided, only fetch approved reviews by default
    const whereClause = all ? {} : { is_approved: true };

    const reviews = await prisma.review.findMany({
      where: whereClause,
      orderBy: { review_date: "desc" }
    });

    res.status(200).json({
      success: true,
      data: reviews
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
      data: req.body
    });

    res.status(200).json({
      success: true,
      data: review
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await prisma.review.delete({
      where: { id: id as string }
    });

    res.status(200).json({
      success: true,
      data: { message: "Review deleted successfully" }
    });
  } catch (error) {
    next(error);
  }
};
