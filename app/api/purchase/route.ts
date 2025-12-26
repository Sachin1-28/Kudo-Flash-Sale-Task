import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { checkRateLimit, decrementStock, getStock } from "@/lib/redis"
import { v4 as uuidv4 } from "uuid"

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "127.0.0.1"
  const { productId, userId } = await req.json()

  if (!productId || !userId) {
    return NextResponse.json({ success: false, message: "Product ID and User ID are required" }, { status: 400 })
  }

  // 1. IP-based Rate Limiting (10 requests per minute)
  const ipLimit = await checkRateLimit(`ratelimit:ip:${ip}`, 10, 60)
  if (!ipLimit.allowed) {
    return new NextResponse("Too Many Requests", {
      status: 429,
      headers: { "Retry-After": "60" },
    })
  }

  // 2. User-based Rate Limiting (5 attempts per minute)
  const userLimit = await checkRateLimit(`ratelimit:user:${userId}`, 5, 60)
  if (!userLimit.allowed) {
    return new NextResponse("Purchase attempts limit exceeded. Please wait.", {
      status: 429,
      headers: { "Retry-After": "60" },
    })
  }

  try {
    // 3. Atomic Stock Check and Decrement using Redis
    // This is the core concurrency control: DECR in Redis is atomic
    const success = await decrementStock(productId)

    if (!success) {
      return NextResponse.json({ success: false, message: "Out of stock" }, { status: 400 })
    }

    // 4. Persistence in MongoDB (only if Redis decrement succeeded)
    const db = await getDatabase()
    const product = await db.collection("products").findOne({ productId })

    if (!product) {
      // Revert stock if product doesn't exist (edge case)
      await import("@/lib/redis").then((r) => r.redis.incr(`stock:${productId}`))
      return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 })
    }

    const orderId = uuidv4()
    await db.collection("orders").insertOne({
      orderId,
      productId,
      userId,
      quantity: 1,
      totalPrice: product.price,
      status: "completed",
      createdAt: new Date(),
      ip,
    })

    const remainingStock = await getStock(productId)

    return NextResponse.json({
      success: true,
      message: "Purchase successful",
      orderId,
      remainingStock,
    })
  } catch (error) {
    console.error("Purchase error:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
