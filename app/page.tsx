import { getDatabase } from "@/lib/mongodb"
import FlashSaleProduct from "@/components/flash-sale-product"
import type { Product } from "../lib/types"

// This page uses Static Generation (SSG) with ISR for product details
export const revalidate = 60 // Revalidate product details every minute

export default async function HomePage() {
  const db = await getDatabase()
  const products = (await db.collection("products").find({}).toArray()) as unknown as Product[]

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b bg-card px-4 py-6 md:px-6">
        <div className="container mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-primary">FlashLaunch</h1>
          <nav className="hidden space-x-6 md:flex">
            <a href="/admin" className="text-sm font-medium hover:text-primary">
              Admin
            </a>
          </nav>
        </div>
      </header>

      <section className="container mx-auto px-4 py-12 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-extrabold tracking-tighter sm:text-5xl">Live Flash Sale</h2>
          <p className="mx-auto mt-4 max-w-[600px] text-muted-foreground md:text-xl">
            Exclusive high-demand products. Limited stock. Zero room for error.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <FlashSaleProduct key={product.productId} product={JSON.parse(JSON.stringify(product))} />
          ))}
        </div>
      </section>

      <footer className="mt-auto border-t py-12">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground md:px-6">
          © 2025 FlashLaunch. High-concurrency demo.
        </div>
      </footer>
    </main>
  )
}
