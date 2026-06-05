const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;
const BACKEND = process.env.BACKEND_URL || "http://backend:5000";

app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`E-Corp Portal running on http://localhost:${PORT}`);
  console.log(`Backend API: ${BACKEND}`);
});
