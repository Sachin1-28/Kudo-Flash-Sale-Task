"use client"

import { useState } from "react"
import type { Product, PurchaseResponse } from "@/lib/types"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import Image from "next/image"
import useSWR from "swr"
import { toast } from "sonner"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function FlashSaleProduct({ product }: { product: Product }) {
  const [isPurchasing, setIsPurchasing] = useState(false)


  // Live stock count separately using SWR for real-time updates
  const { data, mutate } = useSWR(`/api/stock/${product.productId}`, fetcher, {
    refreshInterval: 1000, // Refresh every second
    fallbackData: { stock: product.totalStock },
  })

  const currentStock = data?.stock ?? 0
  const stockPercentage = (currentStock / product.totalStock) * 100

  const handlePurchase = async () => {
    setIsPurchasing(true)
    const userId = `user-${Math.floor(Math.random() * 10000)}` // Simulated user session

    try {
      const response = await fetch("/api/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.productId, userId }),
      })

      if (response.status === 429) {
        const message = await response.text()
        toast.error("Slow down !", {
          description: `${message}, retry after sometime` || "You're doing that too fast. Please wait a moment.",
        })
        return
      }

      const result: PurchaseResponse = await response.json()

      if (response.ok && result.success) {
        toast.success("Success!", {
          description: `Order confirmed: ${result.orderId}. Remaining stock: ${result.remainingStock}`,
        })
        mutate() // Immediately refresh stock count
      } else {
        toast.error("Purchase Failed", {
          description: result.message || "Something went wrong",
        })
      }
    } catch (error) {
      toast.error("Error", {
        description: "Failed to connect to server",
      })
    } finally {
      setIsPurchasing(false)
    }
  }

  return (
    <Card className="overflow-hidden border-2 transition-all hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative aspect-square">
          <Image src={product.image || "/placeholder.svg"} alt={product.name} fill className="object-cover" />
          {currentStock === 0 && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-sm">
              <Badge variant="destructive" className="px-4 py-2 text-lg font-bold">
                SOLD OUT
              </Badge>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl">{product.name}</CardTitle>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{product.description}</p>
          </div>
          <p className="text-xl font-bold">${product.price}</p>
        </div>

        <div className="mt-6 space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Stock Availability</span>
            <span className={currentStock < 3 ? "text-destructive" : "text-primary"}>
              {currentStock} / {product.totalStock} left
            </span>
          </div>
          <Progress value={stockPercentage} className="h-2" />
        </div>
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <Button
          className="w-full text-lg font-semibold h-12 cursor-pointer"
          onClick={handlePurchase}
          disabled={isPurchasing || currentStock <= 0}
        >
          {isPurchasing ? "Processing..." : currentStock <= 0 ? "Out of Stock" : "Buy Now"}
        </Button>
      </CardFooter>
    </Card>
  )
}
