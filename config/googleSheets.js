
import "dotenv/config";
import { google } from "googleapis";

const rawPrivateKey = process.env.GOOGLE_PRIVATE_KEY;

const privateKey = rawPrivateKey
    ?.replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n")
    .replace(/\r/g, "")
    .trim();

if (!process.env.GOOGLE_CLIENT_EMAIL || !privateKey) {
    throw new Error("Google service account credentials are missing.");
}

if (
    !privateKey.startsWith("-----BEGIN PRIVATE KEY-----") ||
    !privateKey.endsWith("-----END PRIVATE KEY-----")
) {
    throw new Error("Google private key format is invalid.");
}

const auth = new google.auth.GoogleAuth({
    credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: privateKey
    },
    scopes: [
        "https://www.googleapis.com/auth/spreadsheets"
    ]
});

const googleSheets = google.sheets({
    version: "v4",
    auth
});

export default googleSheets;
