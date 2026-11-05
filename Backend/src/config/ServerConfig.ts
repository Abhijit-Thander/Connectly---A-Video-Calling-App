import dotenv from "dotenv";

dotenv.config();

export const Config = {
  PORT: process.env["PORT"] || 8000,
};
