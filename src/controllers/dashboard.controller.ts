import { Request, Response, NextFunction } from "express";
import prisma from "../services/prisma";

// Helper function to calculate percentage change
const calculateTrend = (current: number, previous: number) => {
  if (previous === 0) {
    if (current === 0) return { trend: "—", trendText: "No change vs last month", trendUp: null };
    return { trend: "100%", trendText: "vs last month", trendUp: true };
  }
  
  const change = ((current - previous) / previous) * 100;
  const isUp = change > 0;
  const isDown = change < 0;
  
  return {
    trend: `${isUp ? '+' : ''}${change.toFixed(1)}%`,
    trendText: "vs last month",
    trendUp: isUp ? true : isDown ? false : null
  };
};

export const getDashboardData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const now = new Date();
    
    // 30 days ago
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 30);
    
    // 60 days ago (for trend comparison)
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(now.getDate() - 60);

    // 7 days ago (for charts)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);

    // Fetch Current Period Counts
    const [
      currentQuotesCount,
      currentBookingsCount,
      currentCustomersCount,
      currentReviewsCount,
      
      // Fetch Previous Period Counts
      previousQuotesCount,
      previousBookingsCount,
      previousCustomersCount,
      previousReviewsCount,

      // Fetch Recent Items
      recentQuotes,
      recentBookings,

      // Fetch Bookings for Chart (Last 7 days)
      recentChartBookings
    ] = await Promise.all([
      prisma.quote.count({ where: { created_at: { gte: thirtyDaysAgo } } }),
      prisma.booking.count({ where: { created_at: { gte: thirtyDaysAgo } } }),
      prisma.customer.count({ where: { created_at: { gte: thirtyDaysAgo } } }),
      prisma.review.count({ where: { created_at: { gte: thirtyDaysAgo } } }),

      prisma.quote.count({ where: { created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),
      prisma.booking.count({ where: { created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),
      prisma.customer.count({ where: { created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),
      prisma.review.count({ where: { created_at: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),

      prisma.quote.findMany({
        take: 5,
        orderBy: { created_at: 'desc' },
        include: { customer: true, service: true }
      }),
      
      prisma.booking.findMany({
        take: 5,
        orderBy: { created_at: 'desc' },
        include: { customer: true, service: true }
      }),

      prisma.booking.findMany({
        where: { created_at: { gte: sevenDaysAgo } },
        select: { created_at: true }
      })
    ]);

    // Format stats with trends
    const stats = {
      quotes: {
        value: currentQuotesCount,
        ...calculateTrend(currentQuotesCount, previousQuotesCount)
      },
      bookings: {
        value: currentBookingsCount,
        ...calculateTrend(currentBookingsCount, previousBookingsCount)
      },
      customers: {
        value: currentCustomersCount,
        ...calculateTrend(currentCustomersCount, previousCustomersCount)
      },
      reviews: {
        value: currentReviewsCount,
        ...calculateTrend(currentReviewsCount, previousReviewsCount)
      }
    };

    // Format chart data (Last 7 Days)
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateString = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      // Count bookings for this specific day
      const count = recentChartBookings.filter(b => {
        const bookingDate = new Date(b.created_at);
        return bookingDate.getDate() === d.getDate() && bookingDate.getMonth() === d.getMonth();
      }).length;

      chartData.push({
        name: dateString,
        bookings: count
      });
    }

    const [
      newQuotesCount,
      upcomingBookingsCount,
      completedJobsCount,
      unreadContactsCount,
      pendingReviewsCount,
    ] = await Promise.all([
      prisma.quote.count({ where: { status: 'New' } }),
      prisma.booking.count({ where: { status: { in: ['New', 'Contacted', 'Quoted', 'Confirmed'] } } }),
      prisma.booking.count({ where: { status: 'Completed' } }),
      prisma.contactMessage.count({ where: { status: 'New' } }),
      prisma.review.count({ where: { is_approved: false } }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats,
        summary: {
          newQuotes: newQuotesCount,
          upcomingBookings: upcomingBookingsCount,
          completedJobs: completedJobsCount,
          unreadContacts: unreadContactsCount,
          pendingReviews: pendingReviewsCount,
        },
        chartData,
        recentQuotes,
        recentBookings
      }
    });

  } catch (error) {
    next(error);
  }
};
