import { Router } from "express";
import { login, register } from "../controllers/authController.js";
import { validateBody } from "../middlewares/validator.js";
import { loginSchema, registerSchema } from "../validators/authValidator.js";

const router = Router();

router.post("/register", validateBody(registerSchema), register);
router.post("/login", validateBody(loginSchema), login);

export default router;
