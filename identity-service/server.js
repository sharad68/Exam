const express = require("express");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const { users } = require("./data");

const app = express();
app.use(express.json());

// Interactive API docs (Swagger UI)
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = 3001;

// List all users
app.get("/users", (req, res) => {
  res.json(users);
});

// Get one user by id
app.get("/users/:id", (req, res) => {
  const id = Number(req.params.id);
  const user = users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json(user);
});

// Check if a user exists -> { id, exists: true/false }
app.get("/users/:id/exists", (req, res) => {
  const id = Number(req.params.id);
  const exists = users.some((u) => u.id === id);
  res.json({ id, exists });
});

app.listen(PORT, () => {
  console.log(`Identity Service running on http://localhost:${PORT}`);
});