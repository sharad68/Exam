// Swagger docs for the Booking Service (shown at /docs)
module.exports = {
  openapi: "3.0.0",
  info: {
    title: "Booking Service",
    version: "1.0.0",
    description: "Orchestrates a booking by calling Identity, Inventory and Payment.",
  },
  paths: {
    "/bookings": {
      get: {
        summary: "List all bookings",
        responses: { 200: { description: "List of bookings" } },
      },
      post: {
        summary: "Create a full booking",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  userId: { type: "integer" },
                  eventId: { type: "integer" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Booking confirmed" },
          400: { description: "User does not exist" },
          402: { description: "Payment refused (seat released)" },
        },
      },
    },
    "/bookings/{id}": {
      get: {
        summary: "Get one booking",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "The booking" },
          404: { description: "Booking not found" },
        },
      },
    },
  },
};
