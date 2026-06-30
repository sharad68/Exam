// Swagger docs for the Identity Service (shown at /docs)
module.exports = {
  openapi: "3.0.0",
  info: {
    title: "Identity Service",
    version: "1.0.0",
    description: "Manages users and checks if a user exists.",
  },
  paths: {
    "/users": {
      get: {
        summary: "List all users",
        responses: { 200: { description: "List of users" } },
      },
    },
    "/users/{id}": {
      get: {
        summary: "Get one user",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "The user" },
          404: { description: "User not found" },
        },
      },
    },
    "/users/{id}/exists": {
      get: {
        summary: "Check if a user exists",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Returns { id, exists }" } },
      },
    },
  },
};
