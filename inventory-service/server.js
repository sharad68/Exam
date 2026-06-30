const express = require("express");
const crypto = require("crypto");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const { events, holds } = require("./data");

const app = express();
app.use(express.json());

// Interactive API docs (Swagger UI)
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = 3002;

// List all events
app.get("/events", (req, res) => {
  res.json(events);
});

// Get one event
app.get("/events/:id", (req, res) => {
  const id = Number(req.params.id);
  const event = events.find((e) => e.id === id);
  if (!event) return res.status(404).json({ error: "Event not found" });
  res.json(event);
});

// Temporarily reserve (HOLD) one seat.
// Takes a seat out of availableSeats and returns a holdId.
app.post("/reservations", (req, res) => {
  const eventId = Number(req.body.eventId);
  const event = events.find((e) => e.id === eventId);

  if (!event) return res.status(404).json({ error: "Event not found" });
  if (event.availableSeats <= 0) {
    return res.status(409).json({ error: "No seats available" });
  }

  event.availableSeats -= 1; // hold the seat
  const hold = {
    holdId: crypto.randomUUID(),
    eventId: event.id,
    status: "held",
  };
  holds.push(hold);
  res.status(201).json(hold);
});

// CONFIRM a hold -> the seat is sold for good.
app.post("/reservations/:holdId/confirm", (req, res) => {
  const hold = holds.find((h) => h.holdId === req.params.holdId);
  if (!hold) return res.status(404).json({ error: "Hold not found" });
  if (hold.status !== "held") {
    return res.status(409).json({ error: `Cannot confirm a hold in status '${hold.status}'` });
  }
  hold.status = "confirmed";
  res.json(hold);
});

// CANCEL a hold -> give the seat back (this is the "undo" step).
app.post("/reservations/:holdId/cancel", (req, res) => {
  const hold = holds.find((h) => h.holdId === req.params.holdId);
  if (!hold) return res.status(404).json({ error: "Hold not found" });

  if (hold.status === "confirmed") {
    return res.status(409).json({ error: "Cannot cancel a confirmed reservation" });
  }
  if (hold.status === "canceled") {
    return res.json(hold); // already canceled -> safe to call again
  }

  const event = events.find((e) => e.id === hold.eventId);
  if (event) event.availableSeats += 1; // release the seat
  hold.status = "canceled";
  res.json(hold);
});

app.listen(PORT, () => {
  console.log(`Inventory Service running on http://localhost:${PORT}`);
});