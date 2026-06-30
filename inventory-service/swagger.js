// Swagger docs for the Inventory Service (shown at /docs)
module.exports = {
  openapi: "3.0.0",
  info: {
    title: "Inventory Service",
    version: "1.0.0",
    description: "Manages events and seats (hold, confirm, release).",
  },
  paths: {
    "/events": {
      get: {
        summary: "List all events",
        responses: { 200: { description: "List of events" } },
      },
    },
    "/events/{id}": {
      get: {
        summary: "Get one event",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "The event" },
          404: { description: "Event not found" },
        },
      },
    },
    "/reservations": {
      post: {
        summary: "Hold a seat temporarily",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", properties: { eventId: { type: "integer" } } },
            },
          },
        },
        responses: {
          201: { description: "Seat held, returns a holdId" },
          409: { description: "No seats available" },
        },
      },
    },
    "/reservations/{holdId}/confirm": {
      post: {
        summary: "Confirm a held seat",
        parameters: [{ name: "holdId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Seat confirmed" },
          404: { description: "Hold not found" },
        },
      },
    },
    "/reservations/{holdId}/cancel": {
      post: {
        summary: "Cancel a held seat (give it back)",
        parameters: [{ name: "holdId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Seat released" },
          404: { description: "Hold not found" },
        },
      },
    },
  },
};
