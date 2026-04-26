const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

// Pre-load all models before routes
require("./models/Student");
require("./models/Teacher");
require("./models/Family");
require("./models/AdminRule");

const errorHandler = require("./middleware/errorHandler");

const app = express();

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({
  origin: true,
  credentials: true
}));
app.options("*", cors());

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
// ─── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/auth",      require("./routes/auth"));
app.use("/api/students",  require("./routes/students"));
app.use("/api/teachers",  require("./routes/teachers"));
app.use("/api/families",  require("./routes/families"));
app.use("/api/schools",   require("./routes/schools"));
app.use("/api/education", require("./routes/education"));
app.use("/api/admin",     require("./routes/admin"));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get("/", (_req, res) => res.json({
  status: "OK",
  service: "Child Labour Eradication API",
  version: "1.0.0",
  timestamp: new Date().toISOString(),
}));

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ message: "Route not found" }));

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);

// ─── DB + Start ───────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/child_labour_eradication")
  .then(() => {
    console.log("✓ MongoDB connected");
    app.listen(PORT, () => console.log(`✓ Server running on http://localhost:${PORT}`));
  })
  .catch((err) => { console.error("✗ DB connection failed:", err.message); process.exit(1); });
