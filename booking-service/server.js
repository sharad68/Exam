const express = require("express");
const crypto = require("crypto");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");

const app = express();
app.use(express.json());

// Interactive API docs (Swagger UI)
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = 3004;

// Where the other services live.
// Defaults work when running locally with "node"; Docker overrides them
// with the service names (see docker-compose.yml).
const IDENTITY_URL = process.env.IDENTITY_URL || "http://localhost:3001";
const INVENTORY_URL = process.env.INVENTORY_URL || "http://localhost:3002";
const PAYMENT_URL = process.env.PAYMENT_URL || "http://localhost:3003";

// In-memory store of bookings.
const bookings = [];

// Small helper so the calls below stay readable.
async function http(method, url, body) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await response.json();
  } catch (_) {
    /* no JSON body */
  }
  return { ok: response.ok, status: response.status, data };
}

// List all bookings
app.get("/bookings", (req, res) => res.json(bookings));

// Consult one booking
app.get("/bookings/:id", (req, res) => {
  const booking = bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  res.json(booking);
});

// Create a full reservation -> this is the orchestration.
app.post("/bookings", async (req, res) => {
  const { userId, eventId } = req.body;

  // Create the booking record up front, status "pending".
  const booking = {
    id: crypto.randomUUID(),
    userId,
    eventId,
    status: "pending",
    holdId: null,
    paymentId: null,
    reason: null,
    createdAt: new Date().toISOString(),
  };
  bookings.push(booking);

  try {
    // STEP 1 - Does the user exist?
    const userRes = await http("GET", `${IDENTITY_URL}/users/${userId}/exists`);
    if (!userRes.ok || !userRes.data?.exists) {
      booking.status = "canceled";
      booking.reason = "User does not exist";
      return res.status(400).json(booking);
    }

    // STEP 2 - Hold a seat.
    const holdRes = await http("POST", `${INVENTORY_URL}/reservations`, { eventId });
    if (!holdRes.ok) {
      booking.status = "canceled";
      booking.reason = holdRes.data?.error || "Could not reserve a seat";
      return res.status(409).json(booking);
    }
    booking.holdId = holdRes.data.holdId;

    // Get the event price to charge.
    const eventRes = await http("GET", `${INVENTORY_URL}/events/${eventId}`);
    const amount = eventRes.data?.price ?? 0;

    // STEP 3 - Ask for payment.
    const payRes = await http("POST", `${PAYMENT_URL}/payments`, { userId, amount });
    const payment = payRes.data;

    // STEP 5 - Payment refused -> release the seat and stop.
    if (!payment || payment.status !== "accepted") {
      await http("POST", `${INVENTORY_URL}/reservations/${booking.holdId}/cancel`);
      booking.status = "payment_failed";
      booking.reason = payment?.reason || "Payment refused";
      return res.status(402).json(booking);
    }
    booking.paymentId = payment.paymentId;

    // STEP 4 - Payment accepted -> confirm the seat for good.
    const confirmRes = await http(
      "POST",
      `${INVENTORY_URL}/reservations/${booking.holdId}/confirm`
    );
    if (!confirmRes.ok) {
      // Safety net: if confirm fails, release the seat so nothing gets stuck.
      await http("POST", `${INVENTORY_URL}/reservations/${booking.holdId}/cancel`);
      booking.status = "canceled";
      booking.reason = "Could not confirm the reservation";
      return res.status(500).json(booking);
    }

    booking.status = "confirmed";
    return res.status(201).json(booking);
  } catch (err) {
    // Something unexpected (e.g. a service is down).
    // If we already held a seat, release it to stay consistent.
    if (booking.holdId && booking.status === "pending") {
      await http("POST", `${INVENTORY_URL}/reservations/${booking.holdId}/cancel`).catch(() => {});
    }
    booking.status = "canceled";
    booking.reason = "Internal error: " + err.message;
    return res.status(500).json(booking);
  }
});

app.listen(PORT, () => {
  console.log(`Booking Service running on http://localhost:${PORT}`);
});