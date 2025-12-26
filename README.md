# Flash Sale Concurrency Module

A high-performance Next.js application built to handle limited-stock product launches with bulletproof concurrency control.

## 🚀 Getting Started

### 1. Installation
```bash
npm install
```

### 2. Environment Variables
Create a `.env.local` file with the following: (Note: If you want you can use your own credentials of this for testing)
```env
// MONGO_URI = "mongodb+srv://netflixpgsn:netflixpgsn@cluster0.xcndh.mongodb.net"
// KV_REST_API_TOKEN = "AdCaAAIncDE3MjA3NzIyZTQ1Yjk0NGQ3OTllN2Q0MGM5Y2JlNjlmOXAxNTM0MDI"
// KV_REST_API_URL = "https://shining-fowl-53402.upstash.io"
```

### 3. Seed Database
Initialize your database with test products:
```bash
node scripts/seed-database.js
```

### 4. Run Application
```bash
npm run dev
```

## 🛠 Concurrency Control Approach

This module uses **Redis-based Atomic Operations** for inventory management.
- **Atomic Decrement:** We use the Redis `DECR` command which is single-threaded and atomic. This ensures that even if 100 requests arrive at the same millisecond, Redis processes them sequentially.
- **Dual-Layer Validation:** Stock is checked and reserved in Redis first. Only after a successful reservation is the order persisted to MongoDB.
- **Rate Limiting:** IP-based and User-based rate limiting prevent bot spamming and brute-force attacks using sliding-window counters in Redis.

## 📊 Admin Dashboard
Access the real-time analytics at `/admin`.
- **Performance:** Aggregations run directly on MongoDB for sub-100ms response times.
- **Visibility:** Track revenue trends, top products, and unit velocity.

## 🧪 Stress Testing
Simulate 50 simultaneous users fighting for 10 items:
```bash
node scripts/stress-test.js
```
The test validates that exactly 10 orders succeed and stock never drops below zero.


## Note
In this implementation, if all products are sold out, I will update the stock from the product collection. If this is not needed, simply comment out lines 12 to 19 in the api/stock/[id]/route.ts file


## 📝 Raw Admin Query (Example)
```javascript
db.orders.aggregate([
  { $match: { status: "completed" } },
  {
    $group: {
      _id: "$productId",
      unitsSold: { $sum: "$quantity" }
    }
  },
  { $sort: { unitsSold: -1 } },
  { $limit: 3 }
])


