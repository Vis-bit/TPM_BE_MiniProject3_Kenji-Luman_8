import "dotenv/config";

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET not found. Please add it in .env");
}

export default {
  port: Number(process.env.PORT) || 3000,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET,
};
