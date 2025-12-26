import clientPromise from "../lib/mongodb"

async function seed() {
  const client = await clientPromise
  const db = client.db("flash-sale")

  const products = [
    {
      pid: "iphone-15-pro",
      name: "iPhone 15 Pro",
      description: "Experience the next generation of iPhone with A17 Pro chip and titanium design.",
      price: 999,
      stock: 10,
      image: "/iphone-15-pro.png",
    },
    {
      pid: "macbook-air-m3",
      name: "MacBook Air M3",
      description: "The world's most popular laptop is better than ever with the M3 chip.",
      price: 1099,
      stock: 5,
      image: "/macbook-air-m3.jpg",
    },
  ]

  await db.collection("products").deleteMany({})
  await db.collection("products").insertMany(products)
  await db.collection("orders").deleteMany({})

  console.log("Database seeded successfully")
  process.exit(0)
}

seed()
