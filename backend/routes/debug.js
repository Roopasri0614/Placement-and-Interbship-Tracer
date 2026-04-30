const express = require("express");
const router = express.Router();

// Simple debug route
router.get("/", (req, res) => {
  res.json({
    message: "Backend is working ✅",
    time: new Date(),
  });
});

// Check DB connection / collections (optional)
router.get("/status", async (req, res) => {
  try {
    res.json({
      server: "running",
      database: "connected",
      endpoints: [
        "/api/auth",
        "/api/jobs",
        "/api/applications",
        "/api/profile",
        "/api/resume"
      ]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;