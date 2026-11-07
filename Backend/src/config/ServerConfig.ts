import dotenv from "dotenv";

dotenv.config();

export const Config = {
  PORT: process.env["PORT"] || 8000,
  FRONTEND_URL: process.env["FRONTEND_URL"] || "http://localhost:3000",
};
