import { prisma } from "../utils/prisma.js";
import { getNextDexId } from "../utils/nextDexId.js";
import { HttpError } from "../middlewares/errors.js";
import {
  removeOldSprite,
  removeUploadedFile,
  SPRITES_URL_PREFIX,
} from "../utils/file.js";

// GET /api/pokemon?page=1&pageSize=10
export async function getAllPokemon(req, res, next) {
  try {
    const { page = 1, pageSize = 10 } = req.validatedQuery ?? {};
    const skip = (page - 1) * pageSize;

    const isAdmin = req.user.role === "ADMIN";
    const whereClause = isAdmin
      ? {}
      : { userId: { in: [1, req.user.id] } };

    const [entries, totalCount] = await Promise.all([
      prisma.pokemonEntry.findMany({
        where: whereClause,
        include: {
          category: true,
        },
        orderBy: {
          id: "asc",
        },
        skip,
        take: pageSize,
      }),
      prisma.pokemonEntry.count({
        where: whereClause,
      }),
    ]);

    const totalPages = totalCount === 0 ? 0 : Math.ceil(totalCount / pageSize);

    return res.status(200).json({
      count: entries.length,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages,
      },
      data: entries,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/pokemon/search?name=&category=&categoryId=&isCustom=&minHeightMeters=&maxHeightMeters=&minWeightKg=&maxWeightKg=&page=1&pageSize=10
export async function searchPokemon(req, res, next) {
  try {
    const {
      name,
      category,
      categoryId,
      isCustom,
      userId,
      minHeightMeters,
      maxHeightMeters,
      minWeightKg,
      maxWeightKg,
      page = 1,
      pageSize = 10,
    } = req.validatedQuery ?? {};

    const isAdmin = req.user.role === "ADMIN";
    const where = isAdmin ? {} : { userId: { in: [1, req.user.id] } };

    if (name) {
      where.name = { contains: name };
    }

    if (isCustom !== undefined) {
      where.isCustom = isCustom;
    }

    if (categoryId !== undefined || category) {
      where.category = {
        ...(categoryId !== undefined ? { id: categoryId } : {}),
        ...(category ? { name: { contains: category } } : {}),
      };
    }

    if (minHeightMeters !== undefined || maxHeightMeters !== undefined) {
      where.heightMeters = {
        ...(minHeightMeters !== undefined ? { gte: minHeightMeters } : {}),
        ...(maxHeightMeters !== undefined ? { lte: maxHeightMeters } : {}),
      };
    }

    if (minWeightKg !== undefined || maxWeightKg !== undefined) {
      where.weightKg = {
        ...(minWeightKg !== undefined ? { gte: minWeightKg } : {}),
        ...(maxWeightKg !== undefined ? { lte: maxWeightKg } : {}),
      };
    }

    const skip = (page - 1) * pageSize;

    const [entries, totalCount] = await Promise.all([
      prisma.pokemonEntry.findMany({
        where,
        include: {
          category: true,
        },
        orderBy: {
          id: "asc",
        },
        skip,
        take: pageSize,
      }),
      prisma.pokemonEntry.count({ where }),
    ]);

    const totalPages = totalCount === 0 ? 0 : Math.ceil(totalCount / pageSize);

    return res.status(200).json({
      count: entries.length,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages,
      },
      data: entries,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/pokemon/:name
export async function getPokemonByName(req, res, next) {
  try {
    const name = req.validatedParams?.name ?? req.params.name;
    const isAdmin = req.user.role === "ADMIN";

    const pokemon = await prisma.pokemonEntry.findUnique({
      where: {
        name: name,
        ...(isAdmin ? {} : { userId: { in: [1, req.user.id] } }),
      },
      include: {
        category: true,
      },
    });

    if (!pokemon) {
      throw new HttpError(404, `No Pokémon found with name "${name}".`);
    }

    return res.status(200).json({
      data: pokemon,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/pokemon
export async function createPokemon(req, res, next) {
  try {
    const {
      name,
      categoryId,
      baseExperience = 0,
      heightMeters = 0,
      weightKg = 0,
      hp = 0,
      attack = 0,
      defense = 0,
      typesText = "Normal",
      abilitiesText = "None",
      movesText = "Tackle",
      isCustom = true,
    } = req.body;
    const spriteUrl = req.file
      ? `${SPRITES_URL_PREFIX}/${req.user.id}/${req.file.filename}`
      : undefined;

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      removeUploadedFile(req.file);
      return next(
        new HttpError(404, `Category with id ${categoryId} does not exist.`),
      );
    }

    const nextDexId = await getNextDexId();

    const created = await prisma.pokemonEntry.create({
      data: {
        dexId: nextDexId,
        name,
        categoryId,
        baseExperience,
        heightMeters,
        weightKg,
        spriteUrl,
        hp,
        attack,
        defense,
        typesText,
        abilitiesText,
        movesText,
        isCustom,
        userId: req.user.id,
      },
      include: {
        category: true,
      },
    });

    return res.status(201).json({
      message: "Pokémon created successfully.",
      data: created,
    });
  } catch (err) {
    removeUploadedFile(req.file);
    if (err?.code === "P2002") {
      return next(
        new HttpError(
          409,
          `A Pokémon with the name "${req.body?.name?.trim()}" already exists.`,
        ),
      );
    }
    return next(err);
  }
}

// PATCH /api/pokemon/:name
export async function updatePokemonByName(req, res, next) {
  try {
    const name = req.validatedParams?.name ?? req.params.name;
    const updates = req.body;
    const isAdmin = req.user.role === "ADMIN";

    if (updates.categoryId !== undefined) {
      const category = await prisma.category.findUnique({
        where: { id: updates.categoryId },
      });

      if (!category) {
        removeUploadedFile(req.file);
        return res.status(400).json({
          error: `Category with id ${updates.categoryId} does not exist.`,
        });
      }
    }

    const old = await prisma.pokemonEntry.findFirst({
      where: isAdmin ? { name } : { name, userId: req.user.id },
      select: { id: true, userId: true, spriteUrl: true },
    });

    if (!old) {
      removeUploadedFile(req.file);
      return next(
        new HttpError(404, `No Pokémon found with name "${req.params.name}"`),
      );
    }

    if (!isAdmin && old.userId !== req.user.id) {
      removeUploadedFile(req.file);
      return next(
        new HttpError(403, `You are not authorized to edit this Pokémon.`),
      );
    }

    // Sprite goes to the creator's folder, not the admin's.
    const spriteOwnerId = old.userId;
    const nextSpriteUrl = req.file
      ? `${SPRITES_URL_PREFIX}/${spriteOwnerId}/${req.file.filename}`
      : undefined;

    const updated = await prisma.pokemonEntry.update({
      where: { id: old.id },
      data: {
        ...updates,
        ...(nextSpriteUrl ? { spriteUrl: nextSpriteUrl } : {}),
      },
      include: {
        category: true,
      },
    });

    if (nextSpriteUrl && old.spriteUrl && old.spriteUrl !== nextSpriteUrl) {
      removeOldSprite(old.spriteUrl);
    }

    return res.status(200).json({
      message: "Pokémon updated successfully.",
      data: updated,
    });
  } catch (err) {
    removeUploadedFile(req.file);
    if (err?.code === "P2002") {
      return next(
        new HttpError(
          409,
          `A Pokémon with the name "${req.body?.name?.trim()}" already exists.`,
        ),
      );
    }
    if (err?.code === "P2025") {
      return next(
        new HttpError(404, `No Pokémon found with name "${req.params.name}"`),
      );
    }
    return next(err);
  }
}

// DELETE /api/pokemon/:name
export async function deletePokemonByName(req, res, next) {
  try {
    const name = req.validatedParams?.name ?? req.params.name;
    const isAdmin = req.user.role === "ADMIN";

    const entry = await prisma.pokemonEntry.findFirst({
      where: { name },
      select: { id: true, userId: true, spriteUrl: true },
    });

    if (!entry) {
      return next(new HttpError(404, `No Pokémon found with name "${name}".`));
    }

    if (!isAdmin && entry.userId !== req.user.id) {
      return next(
        new HttpError(403, "You are not authorized to delete this Pokémon."),
      );
    }

    const deleted = await prisma.pokemonEntry.delete({
      where: { id: entry.id },
      select: { spriteUrl: true },
    });

    removeOldSprite(deleted.spriteUrl);

    return res.status(200).json({
      message: "Pokémon deleted successfully.",
    });
  } catch (err) {
    if (err?.code === "P2025") {
      throw new HttpError(
        404,
        `No Pokémon found with name "${req.params.name}"`,
      );
    }
    return next(err);
  }
}
