const { MongoClient } = require("mongodb")
const { Redis } = require("@upstash/redis")
require("dotenv").config({ path: ".env.local" })

// Use the URI provided in the prompt
// const MONGO_URI = "mongodb+srv://netflixpgsn:netflixpgsn@cluster0.xcndh.mongodb.net"
// const KV_REST_API_TOKEN = "AdCaAAIncDE3MjA3NzIyZTQ1Yjk0NGQ3OTllN2Q0MGM5Y2JlNjlmOXAxNTM0MDI"
// const KV_REST_API_URL = "https://shining-fowl-53402.upstash.io"
// Note: Ensure UPSTASH environment variables are available when running
const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
})

const products = [
  {
    productId: "iphone-15-pro",
    name: "iPhone 15 Pro",
    description: "Titanium design, A17 Pro chip, and a versatile camera system.",
    price: 999,
    totalStock: 10,
    image: "/iphone-15-pro-hands.png",
  },
  {
    productId: "macbook-pro-14",
    name: 'MacBook Pro 14"',
    description: "Mind-blowing performance with the M3 Pro chip. Built for creators.",
    price: 1999,
    totalStock: 15,
    image: "/silver-macbook-pro-desk.png",
  },
  {
    productId: "airpods-pro-2",
    name: "AirPods Pro (2nd Gen)",
    description: "Up to 2x more Active Noise Cancellation. Magic like you've never heard.",
    price: 249,
    totalStock: 25,
    image: "/airpods-pro-lifestyle.png",
  },
]

async function seed() {
  const client = new MongoClient(process.env.MONGODB_URI)

  try {
    await client.connect()
    console.log(" Connected to MongoDB")

    const db = client.db("flashsale")
    const productsCollection = db.collection("products")

    // Clear existing data
    await productsCollection.deleteMany({})
    console.log(" Cleared existing products")

    // Insert new data
    await productsCollection.insertMany(products)
    console.log(" Seeded MongoDB products collection with productId unique field")

    // Sync to Redis for live stock tracking
    for (const product of products) {
      await redis.set(`stock:${product.productId}`, product.totalStock)
      console.log(` Initialized Redis stock for ${product.productId}: ${product.totalStock}`)
    }

    console.log(" Seeding complete!")
  } catch (error) {
    console.error(" Seeding failed:", error)
  } finally {
    await client.close()
  }
}

seed()
