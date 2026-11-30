import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import createOrderHandler from "./api/create-order.js";
import verifyPaymentHandler from "./api/verify-payment.js";
import siteRouter from "./api/site-router.js";
import locationRouter from "./api/location-router.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN
    ? process.env.FRONTEND_ORIGIN.split(",").map((value) => value.trim())
    : true,
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.get("/api/health", (_req, res) => res.status(200).json({ ok: true }));

// Dynamic site content
app.use("/api/site", siteRouter);
app.use("/api", locationRouter);

// Keep local Express and Vercel serverless routes on the same trusted pricing
// and payment-verification implementation to prevent security drift.
app.post("/api/create-order", (req, res) => createOrderHandler(req, res));
app.post("/api/verify-payment", (req, res) => verifyPaymentHandler(req, res));

// Serve static frontend files (from dist/ if built, or root directory)
const distPath = path.join(__dirname, "dist");
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}
// Serve Vite public assets (including TinaCMS editorial JSON) during local Express development.
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(__dirname));

// Fallback to index.html for single-page routing
app.get("*", (req, res) => {
  if (!req.path.startsWith("/api/")) {
    if (fs.existsSync(path.join(distPath, "index.html"))) {
      res.sendFile(path.join(distPath, "index.html"));
    } else {
      res.sendFile(path.join(__dirname, "index.html"));
    }
  }
});

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`Bharat Pro Expert server listening on port ${port}`));
