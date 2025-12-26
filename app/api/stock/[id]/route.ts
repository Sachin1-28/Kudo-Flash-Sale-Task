import { type NextRequest, NextResponse } from "next/server"
import { getStock, setStock } from "@/lib/redis"
import { getDatabase } from "@/lib/mongodb"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: productId } = await params

  // Try to get from Redis first
  let stock = await getStock(productId)

  // If Redis is empty, fallback to DB and populate Redis
  if (stock === 0) {
    const db = await getDatabase()
    const product = await db.collection("products").findOne({ productId })
    if (product) {
      stock = product.totalStock
      await setStock(productId, stock)
    }
  }

  return NextResponse.json({ stock })
}
