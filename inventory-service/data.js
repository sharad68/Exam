const events = [
  { id: 1, name: "Rock Concert", availableSeats: 3, price: 80 },
  { id: 2, name: "Tech Conference", availableSeats: 2, price: 200 },
  { id: 3, name: "Theatre Play", availableSeats: 1, price: 600 },
];

// Temporary holds and confirmed reservations.
// A hold's status goes: "held" -> "confirmed"  OR  "held" -> "canceled"
const holds = [];

module.exports = { events, holds };