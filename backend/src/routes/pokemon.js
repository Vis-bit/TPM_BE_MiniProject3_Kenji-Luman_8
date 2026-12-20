import { Router } from "express";
import {
  getAllPokemon,
  searchPokemon,
  getPokemonByName,
  createPokemon,
  updatePokemonByName,
  deletePokemonByName,
} from "../controllers/pokemonController.js";
import {
  validateQuery,
  validateParams,
  validateBody,
} from "../middlewares/validator.js";
import {
  createPokemonSchema,
  getAllPokemonQuerySchema,
  pokemonNameParamSchema,
  searchPokemonQuerySchema,
  updatePokemonSchema,
} from "../validators/pokemonValidator.js";
import { uploadSprite } from "../utils/file.js";
import { prisma } from "../utils/prisma.js";

const router = Router();
const upload = uploadSprite;

// Resolves the pokemon owner's userId and stores it on req.spriteOwnerId
// so multer saves the sprite to the creator's folder, not the admin's.
async function resolveSpriteOwner(req, res, next) {
  try {
    const name = req.params.name;
    const entry = await prisma.pokemonEntry.findFirst({
      where: { name },
      select: { userId: true },
    });
    req.spriteOwnerId = entry?.userId ?? req.user.id;
    next();
  } catch (err) {
    next(err);
  }
}

router.get("/search", validateQuery(searchPokemonQuerySchema), searchPokemon);

router.get("/", validateQuery(getAllPokemonQuerySchema), getAllPokemon);
router.post(
  "/",
  upload.single("sprite"),
  validateBody(createPokemonSchema),
  createPokemon,
);

router.get("/:name", validateParams(pokemonNameParamSchema), getPokemonByName);
router.patch(
  "/:name",
  resolveSpriteOwner,
  upload.single("sprite"),
  validateParams(pokemonNameParamSchema),
  validateBody(updatePokemonSchema),
  updatePokemonByName,
);
router.delete(
  "/:name",
  validateParams(pokemonNameParamSchema),
  deletePokemonByName,
);

export default router;
