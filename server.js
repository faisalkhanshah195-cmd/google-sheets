
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import signupRoutes from "./routes/signupRoutes.js";
import googleSheets from "./config/googleSheets.js";

dotenv.config();

const app = express();
// Trust the Vercel proxy for client IP identification
app.set("trust proxy", 1);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Check required environment variables
if (!process.env.GOOGLE_SHEET_ID) {
    console.error("GOOGLE_SHEET_ID is missing from .env");
    process.exit(1);
}

// Security headers
app.use(helmet());

// Request size limits
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({
    extended: true,
    limit: "10kb"
}));

// Rate limiter
const signupLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        success: false,
        message: "Too many signup attempts. Please try again later."
    },
    standardHeaders: "draft-7",
    legacyHeaders: false
});

// Static frontend
app.use(express.static(path.join(__dirname, "public")));

// Signup API
app.use("/api/signup", signupLimiter, signupRoutes);

// Server test
app.get("/api/test", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is running successfully!"
    });
});

// Google Sheets test
app.get("/api/sheets-test", async (req, res) => {
    try {
        const result = await googleSheets.spreadsheets.get({
            spreadsheetId: process.env.GOOGLE_SHEET_ID
        });

        return res.status(200).json({
            success: true,
            message: "Google Sheets connected successfully!",
            spreadsheetName: result.data.properties.title
        });

    } catch (error) {
        console.error("Google Sheets Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Google Sheets connection failed."
        });
    }
});

// Unknown API routes
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found."
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err.message);

    res.status(500).json({
        success: false,
        message: "An unexpected error occurred."
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
