import dotenv from "dotenv";
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from "compression";
import cookieParser from "cookie-parser";
import { verifyEmailConnection } from './lib/email/client.js';
import routes from "./routes/index.route.js";

const app = express();
const port = process.env.PORT ?? 5000;

// Security middleware
app.set("trust proxy", 1);
app.use(helmet());

app.use(
  helmet.contentSecurityPolicy({
    directives: { defaultSrc: "'self'", scriptSrc: "'self'" },
  })
);
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(',') || '*',
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "QUERY"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
app.use(compression());
app.use(cookieParser());


// Rate limiting (stricter for auth endpoints)
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
});
app.use(globalLimiter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/v1/', routes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const start = async () => {
  await verifyEmailConnection();
  app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});