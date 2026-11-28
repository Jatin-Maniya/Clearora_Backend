import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import routes from "./routes";
import { errorHandler } from "./middlewares/error.middleware";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

const allowedOrigins = [
  "https://clearora.vercel.app",
  "https://clearora-frontend.vercel.app",
  "http://localhost:3000", // Always allow local development
  "http://127.0.0.1:3000"
];
const envOrigins = [process.env.FRONTEND_URL, process.env.FRONTEND_URLS]
  .filter(Boolean)
  .flatMap((value) => String(value).split(","))
  .map((url) => url.trim().replace(/\/+$/, ""))
  .filter(Boolean);
allowedOrigins.push(...envOrigins);

const isAllowedOrigin = (origin?: string) => {
  if (!origin) return true;
  const normalizedOrigin = origin.replace(/\/+$/, "");
  if (
    allowedOrigins.includes(normalizedOrigin) ||
    /^https:\/\/clearora(?:-[a-z0-9-]+)*\.vercel\.app$/i.test(normalizedOrigin) ||
    normalizedOrigin.startsWith("http://localhost:") ||
    normalizedOrigin.startsWith("http://127.0.0.1:") ||
    process.env.NODE_ENV !== "production"
  ) {
    return true;
  }
  return false;
};

app.use(cors({
  origin: function (origin, callback) {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
    } else {
      const err: any = new Error("Not allowed by CORS");
      err.statusCode = 403;
      callback(err);
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());
app.use(cookieParser());

// Basic health check
app.get("/api/health", (req, res) => {
  res.json({ success: true, data: { status: "OK", timestamp: new Date() } });
});

// API Routes
app.use("/api", routes);

// Global Error Handler
app.use(errorHandler);

if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

export default app;
