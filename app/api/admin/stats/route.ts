import { NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"

export async function GET() {
  try {
    const db = await getDatabase()
    const ordersCollection = db.collection("orders")

    // Performance note: In a real system, these would benefit from indexes on status and createdAt
    const startTime = Date.now()

    // 1. Aggregation for Total Revenue and Units Sold
    const generalStats = await ordersCollection
      .aggregate([
        { $match: { status: "completed" } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalPrice" },
            totalUnitsSold: { $sum: "$quantity" },
          },
        },
      ])
      .toArray()

    // 2. Aggregation for Top 3 Selling Products
    const topProducts = await ordersCollection
      .aggregate([
        { $match: { status: "completed" } },
        {
          $group: {
            _id: "$productId",
            unitsSold: { $sum: "$quantity" },
          },
        },
        { $sort: { unitsSold: -1 } },
        { $limit: 3 },
        {
          $lookup: {
            from: "products",
            localField: "_id",
            foreignField: "productId",
            as: "productInfo",
          },
        },
        {
          $project: {
            productId: "$_id",
            unitsSold: 1,
            productName: { $arrayElemAt: ["$productInfo.name", 0] },
          },
        },
      ])
      .toArray()

    // 3. Revenue by Day (Last 7 Days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const revenueByDay = await ordersCollection
      .aggregate([
        {
          $match: {
            status: "completed",
            createdAt: { $gte: sevenDaysAgo },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            revenue: { $sum: "$totalPrice" },
          },
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            date: "$_id",
            revenue: 1,
            _id: 0,
          },
        },
      ])
      .toArray()

    const executionTime = Date.now() - startTime

    return NextResponse.json({
      totalRevenue: generalStats[0]?.totalRevenue || 0,
      totalUnitsSold: generalStats[0]?.totalUnitsSold || 0,
      topProducts,
      revenueByDay,
      executionTimeMs: executionTime,
    })
  } catch (error) {
    console.error(" Admin stats error:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
