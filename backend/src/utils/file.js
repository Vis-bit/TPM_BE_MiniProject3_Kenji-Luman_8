import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import multer from "multer";
import fs from "fs";
import { HttpError } from "../middlewares/errors.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const SPRITES_DIR = path.resolve(__dirname, "..", "pokemon_sprites");
export const SPRITES_URL_PREFIX = "/pokemon_sprites";

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    // Use spriteOwnerId when set (admin editing another user's pokemon),
    // so the sprite lands in the creator's folder, not the admin's.
    const ownerId = req.spriteOwnerId ?? req.user.id;
    const uploadPath = path.join(SPRITES_DIR, String(ownerId));
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

export const uploadSprite = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (
      !allowedMimeTypes.has(file.mimetype) ||
      ![".jpeg", ".jpg", ".png", ".webp", ".svg"].includes(ext)
    ) {
      return cb(
        new HttpError(400, "Only JPEG, PNG, WEBP, and SVG images are allowed"),
      );
    }
    cb(null, true);
  },
});

export function removeUploadedFile(file) {
  if (!file?.path) return;
  try {
    fs.unlinkSync(file.path);
  } catch (err) {
    if (err?.code !== "ENOENT") throw err;
  }
}

export function removeOldSprite(spriteUrl) {
  if (!spriteUrl || typeof spriteUrl !== "string") return;

  let pathname;
  try {
    pathname = new URL(spriteUrl, "http://localhost").pathname;
  } catch {
    return;
  }

  if (!pathname.startsWith(`${SPRITES_URL_PREFIX}/`)) return;

  const relativePath = decodeURIComponent(
    pathname.slice(SPRITES_URL_PREFIX.length + 1),
  );
  if (!relativePath || path.isAbsolute(relativePath)) return;

  const fullPath = path.resolve(SPRITES_DIR, relativePath);
  if (!fullPath.startsWith(SPRITES_DIR + path.sep)) return;

  try {
    fs.unlinkSync(fullPath);
  } catch (err) {
    if (err?.code !== "ENOENT") throw err;
  }
}
