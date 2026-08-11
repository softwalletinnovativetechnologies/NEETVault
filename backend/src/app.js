import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import routes from "./routes/index.js";
import errorHandler from "./middlewares/error.middleware.js";

const app = express();

// ======================================================
// TRUST PROXY
// ======================================================
// Useful when deployed behind Hostinger / Nginx / proxy.
// It does not affect localhost development.

app.set("trust proxy", 1);

// ======================================================
// SECURITY
// ======================================================

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  }),
);

// ======================================================
// COMPRESSION
// ======================================================

app.use(compression());

// ======================================================
// LOGGER
// ======================================================

app.use(morgan("dev"));

// ======================================================
// CORS
// ======================================================
// IMPORTANT:
// CORS MUST COME BEFORE RATE LIMITER AND API ROUTES.
// This also allows browser preflight (OPTIONS) requests.

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://neetvault.softwalletinnovativetechnologies.cloud",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      // e.g. Postman, server-to-server requests.
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("❌ CORS BLOCKED:", origin);

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },

    credentials: true,

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: [
      "Origin",
      "X-Requested-With",
      "Content-Type",
      "Accept",
      "Authorization",
    ],

    exposedHeaders: ["Content-Length", "Content-Type"],

    maxAge: 86400,

    optionsSuccessStatus: 204,
  }),
);

// ======================================================
// RATE LIMITER
// ======================================================
// CORS is already handled above.
// OPTIONS/preflight therefore gets the proper CORS headers.

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 200,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },

  skip: (req) => {
    // Never rate-limit browser preflight requests.
    return req.method === "OPTIONS";
  },
});

app.use(limiter);

// ======================================================
// BODY PARSER
// ======================================================

app.use(
  express.json({
    limit: "10mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  }),
);

// ======================================================
// COOKIE PARSER
// ======================================================

app.use(cookieParser());

// ======================================================
// HEALTH CHECK
// ======================================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to NEETVault API 🚀",
  });
});

// ======================================================
// API HEALTH
// ======================================================

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API Running Successfully 🚀",
    timestamp: new Date().toISOString(),
  });
});

// ======================================================
// API ROUTES
// ======================================================

app.use("/api/v1", routes);

// ======================================================
// 404 ROUTE
// ======================================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route Not Found",
    path: req.originalUrl,
  });
});

// ======================================================
// GLOBAL ERROR HANDLER
// ======================================================

app.use(errorHandler);

export default app;
