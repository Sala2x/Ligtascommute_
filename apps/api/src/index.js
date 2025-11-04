// src/index.js
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import { env } from "./lib/env.js";
import adminRoutes from "./routes/admins.js";
import authRoutes from "./routes/auth.js";
import driverRoutes from "./routes/drivers.js";
import feedbackRoutes from "./routes/feedbacks.js";
import reportRoutes from "./routes/reports.js";

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(morgan("dev"));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/admins", adminRoutes);
app.use("/auth", authRoutes);
app.use("/drivers", driverRoutes);
app.use("/feedbacks", feedbackRoutes);
app.use("/reports", reportRoutes);

// 404
app.use((req, res) => res.status(404).json({ error: "Not found" }));

app.listen(env.PORT, env.HOST, () => {
  console.log(`API ready at http://${env.HOST}:${env.PORT}`);
});
