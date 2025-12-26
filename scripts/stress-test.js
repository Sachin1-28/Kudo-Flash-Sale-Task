// Run this script with: node scripts/stress-test.js
// Make sure the dev server is running (npm run dev)
const http = require("http")

const PRODUCT_ID = "iphone-15-pro"
const REQUEST_COUNT = 50
const BASE_URL = "http://localhost:3000"

async function runStressTest() {
  console.log("🚀 Starting stress test: 50 requests for 10 items")
  console.log("----------------------------------------")

  const results = {
    success: 0,
    failed: 0,
    errors: 0,
  }

  const requests = Array.from({ length: REQUEST_COUNT }).map((_, i) => {
    return new Promise((resolve) => {
      const data = JSON.stringify({
        productId: PRODUCT_ID,
        userId: `stress-test-user-${i}`,
      })

      const req = http.request(
        `${BASE_URL}/api/purchase`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Content-Length": data.length,
          },
        },
        (res) => {
          let responseBody = ""
          res.on("data", (chunk) => (responseBody += chunk))
          res.on("end", () => {
            if (res.statusCode === 200) {
              results.success++
            } else if (res.statusCode === 400 || res.statusCode === 429) {
              results.failed++
            } else {
              results.errors++
            }
            resolve()
          })
        },
      )

      req.on("error", (e) => {
        results.errors++
        resolve()
      })

      req.write(data)
      req.end()
    })
  })

  await Promise.all(requests)

  console.log(`Successful purchases: ${results.success}`)
  console.log(`Failed (out of stock/rate limit): ${results.failed}`)
  if (results.errors > 0) console.log(`Technical errors: ${results.errors}`)

  // Verify final stock via API
  http.get(`${BASE_URL}/api/stock/${PRODUCT_ID}`, (res) => {
    let body = ""
    res.on("data", (chunk) => (body += chunk))
    res.on("end", () => {
      const finalStock = JSON.parse(body).stock
      console.log(`Final stock in database: ${finalStock}`)
      console.log("----------------------------------------")

      if (results.success <= 10 && finalStock >= 0) {
        console.log("✅ TEST PASSED: No overselling detected")
      } else {
        console.log("❌ TEST FAILED: Overselling or data inconsistency detected")
      }
    })
  })
}

runStressTest().catch(console.error)
