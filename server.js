const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const weatherRoutes = require("./routes/weatherRoutes");
const historyRoutes = require("./routes/historyRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL || "http://127.0.0.1:5500",
      "http://localhost:5500",
      "http://localhost:3000",
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: "Too many requests. Try again later.",
  },
});

app.use("/api/", limiter);

app.use("/api/auth", authRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/history", historyRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Weather Dashboard API is running 🌤️",
  });
});

app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found.`,
  });
});

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    console.log("✅ Database connection check completed");
  } catch (error) {
    console.error(
      "⚠️ Database connection failed during startup. Server will continue running."
    );
  }

  const PORT = process.env.PORT || 5000;

  const server = app.listen(PORT, () => {
    console.log(
      `🚀 Server running in ${
        process.env.NODE_ENV || "development"
      } mode on port ${PORT}`
    );
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(
        `❌ Port ${PORT} is already in use. Please stop the other process or change the PORT.`
      );
      process.exit(1);
    } else {
      console.error("❌ Server error:", error);
      process.exit(1);
    }
  });
};

startServer();