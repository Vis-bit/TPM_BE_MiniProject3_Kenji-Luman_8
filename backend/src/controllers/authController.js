import { prisma } from "../utils/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { HttpError } from "../middlewares/errors.js";
import { sendWelcomeEmail } from "../utils/mailer.js";

// POST /api/auth/register
export async function register(req, res, next) {
  try {
    const { username, email, password } = req.body;
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username: username }, { email: email }],
      },
      select: { username: true, email: true },
    });

    if (existingUser?.username === username) {
      return next(new HttpError(409, "Username already taken"));
    } else if (existingUser?.email === email) {
      return next(new HttpError(409, "Email already used"));
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username: username,
        email: email,
        passwordHash: passwordHash,
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    const warnings = [];
    try {
      await sendWelcomeEmail({ email, username });
    } catch (err) {
      console.error("[mailer] welcome email failed", {
        userId: user.id,
        code: err?.code,
        message: err?.message,
      });
      warnings.push("Welcome email could not be delivered right now.");
    }

    return res.status(201).json({
      message: "User created successfully",
      data: user,
      warnings,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/auth/login
export async function login(req, res, next) {
  try {
    const { identifier, password } = req.body;
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new HttpError(401, "Incorrect username/email or password");
    }

    const token = jwt.sign({ id: user.id, role: user.role }, config.jwtSecret, {
      expiresIn: "2h",
    });
    return res.status(200).json({
      message: "Login successful",
      token,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}
