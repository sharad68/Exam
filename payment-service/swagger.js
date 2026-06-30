// Swagger docs for the Payment Service (shown at /docs)
module.exports = {
  openapi: "3.0.0",
  info: {
    title: "Payment Service",
    version: "1.0.0",
    description: "Handles a payment. Amount over 500 is refused, otherwise accepted.",
  },
  paths: {
    "/payments": {
      post: {
        summary: "Process a payment",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  userId: { type: "integer" },
                  amount: { type: "number" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Payment result (accepted or refused)" },
          400: { description: "amount is required" },
        },
      },
    },
  },
};
