export interface Product {
  productId: string // Unified unique identifier
  name: string
  description: string
  price: number
  totalStock: number
  image?: string
}

export interface Order {
  orderId: string
  productId: string
  userId: string
  quantity: number
  totalPrice: number
  status: "pending" | "completed" | "failed"
  createdAt: Date
  ip: string
}

export interface AdminStats {
  totalRevenue: number
  totalUnitsSold: number
  topProducts: {
    productId: string
    productName: string
    unitsSold: number
  }[]
  revenueByDay: {
    date: string
    revenue: number
  }[]
}

export interface PurchaseResponse {
  success: boolean
  message: string
  orderId?: string
  remainingStock?: number
}
