
import express from "express";
import validateSignup from "../middleware/validation.js";
import googleSheets from "../config/googlesheets.js";

const router = express.Router();

// Protect text from being interpreted as a spreadsheet formula
function sanitizeForSheets(value) {
    const text = String(value).trim();

    if (/^[=+\-@\t\r]/.test(text)) {
        return "'" + text;
    }

    return text;
}

router.post("/", validateSignup, async (req, res) => {
    try {
        const { name, email } = req.body;

        const normalizedEmail = email.trim().toLowerCase();

        // Check existing emails
        const existingUsers = await googleSheets.spreadsheets.values.get({
            spreadsheetId: process.env.GOOGLE_SHEET_ID,
            range: "Sheet1!B2:B"
        });

        const emails = existingUsers.data.values || [];

        const emailExists = emails.some((row) => {
            return String(row[0] || "").trim().toLowerCase() === normalizedEmail;
        });

        if (emailExists) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        const signupDate = new Date().toISOString();

        // Save sanitized values
        await googleSheets.spreadsheets.values.append({
            spreadsheetId: process.env.GOOGLE_SHEET_ID,
            range: "Sheet1!A:C",
            valueInputOption: "RAW",
            requestBody: {
                values: [[
                    sanitizeForSheets(name),
                    sanitizeForSheets(normalizedEmail),
                    signupDate
                ]]
            }
        });

        return res.status(201).json({
            success: true,
            message: "Signup completed successfully!"
        });

    } catch (error) {
        console.error("Signup Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later."
        });
    }
});

export default router;
