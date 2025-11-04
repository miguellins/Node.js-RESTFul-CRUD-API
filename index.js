import express from "express";
import mongoose from "mongoose";
import helmet from "helmet";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import userRoutes from "./routes/usersRoutes.js";
import productRoutes from "./routes/productsRoutes.js";

// Dotenv Path
dotenv.config({ path: "./config.env" });

const app = express();
const port = process.env.PORT || 5000;

// Security Middlewares
// Allows the server to accept JSON data in the request body
// Limit JSON size
app.use(express.json({ limit: "10kb" }));

// Adds several HTTP headers that helps protect the app from common vulnerabilities
app.use(helmet());

// Rate Limit
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // maximum of 100 requests per IP
  message: {
    status: "Fail",
    message: "Too many requests from this IP, please try again later.",
  },
  standardHeaders: true, // includes RateLimit-* headers
  legacyHeaders: false, // disables old X-RateLimit-* headers
});

// Applying the limiter to all routes that start with /api
app.use("/api", limiter);

function deepSanitize(obj) {
  // Check if the object is valid and of type object
  if (!obj || typeof obj !== "object") return;

  // Iterate over the keys of the object
  for (const key of Object.keys(obj)) {
    // Check if the key starts with $ or includes _
    if (key.startsWith("$") || key.includes("_")) {
      // Delete the key if it starts with $ or includes _
      delete obj[key];
      // Continue to the next key
      continue;
    }

    // Recursively sanitize the value of the key
    deepSanitize(obj[key]);
  }
}

// Middleware to sanitize the request body, query and params
function sanitizeRequest(req, _res, next) {
  try {
    deepSanitize(req.body);
    deepSanitize(req.query);
    deepSanitize(req.params);
    next();
  } catch (error) {
    console.error("Sanitize middleware error:", error);
    next(error);
  }
}

// Apply sanitization globally after JSON parsing and before routing
app.use(sanitizeRequest);

app.get("/", (req, res) => res.status(200).send("Hello world!"));

// Mounting Routers
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/products", productRoutes);

// Handling Unknow Routes
app.use((req, res, next) => {
  const err = new Error(`Route ${req.originalUrl} not found!`);
  err.statusCode = 404;
  err.status = "Fail";
  next(err);
});

// Connecting to Mongoose
mongoose
  .connect(process.env.DATABASE)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(port, () => console.log(`Server running on port ${port}`));
  })
  .catch((err) => {
    console.error("Mongo connection error:", err);
    process.exit(1);
  });
