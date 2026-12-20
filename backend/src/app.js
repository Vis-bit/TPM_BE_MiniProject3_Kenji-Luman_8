import express from "express";
import { rateLimit } from "express-rate-limit";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import config from "./config/config.js";
import pokemonRoutes from "./routes/pokemon.js";
import categoryRoutes from "./routes/category.js";
import authRoutes from "./routes/auth.js";
import swaggerSpec from "./config/swagger.js";
import { errorHandler } from "./middlewares/errors.js";
import { requireAuth, requireRole } from "./middlewares/auth.js";
import { SPRITES_DIR, SPRITES_URL_PREFIX } from "./utils/file.js";

const app = express();

const globalRateLimit = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 120,
  message: { error: "Too many requests" },
});
const authRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  message: { error: "Too many login attempts" },
});

app.use(globalRateLimit);

app.use(
  cors({
    origin: config.corsOrigin,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());

app.use("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(SPRITES_URL_PREFIX, express.static(SPRITES_DIR));

app.use("/api/auth", authRateLimit, authRoutes);
app.use(
  "/api/pokemon",
  requireAuth,
  requireRole("USER", "ADMIN"),
  pokemonRoutes,
);
app.use(
  "/api/categories",
  requireAuth,
  requireRole("USER", "ADMIN"),
  categoryRoutes,
);

app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

app.use(errorHandler);

export default app;
