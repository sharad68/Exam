const express = require("express");
const crypto = require("crypto");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");

const app = express();
app.use(express.json());

// Interactive API docs (Swagger UI)
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = 3003;

// Business rule: refuse any payment above this amount.
const MAX_AMOUNT = 500;

// Process a payment.
// A refusal is a NORMAL business answer, so we still return HTTP 200
// with status "refused". The caller reads the "status" field to decide.
app.post("/payments", (req, res) => {
  const { userId, amount } = req.body;

  if (amount === undefined || amount === null) {
    return res.status(400).json({ error: "amount is required" });
  }

  if (amount <= 0) {
    return res.json({ status: "refused", reason: "Invalid amount", paymentId: null });
  }

  if (amount > MAX_AMOUNT) {
    return res.json({
      status: "refused",
      reason: `Amount ${amount} exceeds the maximum allowed (${MAX_AMOUNT})`,
      paymentId: null,
    });
  }

  // Payment accepted
  res.json({
    status: "accepted",
    paymentId: crypto.randomUUID(),
    userId,
    amount,
  });
});

app.listen(PORT, () => {
  console.log(`Payment Service running on http://localhost:${PORT}`);
});