import { z } from "zod";

const emptyToUndefined = (val) => (val === "" ? undefined : val);

const optionalBooleanFromForm = (defaultValue) => {
  const schema = z.preprocess((val) => {
    if (val === "" || val === undefined || val === null) return undefined;
    if (typeof val === "boolean") return val;
    if (typeof val === "string") {
      const normalized = val.trim().toLowerCase();
      if (normalized === "true") return true;
      if (normalized === "false") return false;
    }
    return val;
  }, z.boolean());

  return defaultValue === undefined
    ? schema.optional()
    : schema.optional().default(defaultValue);
};

const coerceOptionalInt = (min, max) => {
  let num = z.coerce.number().int();
  if (min !== undefined) num = num.min(min);
  if (max !== undefined) num = num.max(max);
  return z.preprocess(emptyToUndefined, num).optional();
};

const coerceOptionalNumber = (min, message) => {
  let num = z.coerce.number();
  if (min !== undefined) num = message ? num.min(min, message) : num.min(min);
  return z.preprocess(emptyToUndefined, num).optional();
};

const optionalTrimmedString = (min = 1, max) => {
  let str = z.string().trim().min(min);
  if (max !== undefined) str = str.max(max);
  return z.preprocess(emptyToUndefined, str).optional();
};

export const paginationQuerySchema = z.object({
  page: coerceOptionalInt(1).transform((v) => v ?? 1),
  pageSize: coerceOptionalInt(1, 100).transform((v) => v ?? 10),
});

export const getAllPokemonQuerySchema = paginationQuerySchema;

export const pokemonNameParamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Pokémon name is required.")
    .max(100, "Pokémon name is too long."),
});

export const searchPokemonQuerySchema = paginationQuerySchema.extend({
  name: optionalTrimmedString(1, 100),
  category: optionalTrimmedString(1, 100),
  categoryId: z
    .preprocess(emptyToUndefined, z.coerce.number().int().positive())
    .optional(),
  isCustom: optionalBooleanFromForm(),
  minHeightMeters: coerceOptionalNumber(0),
  maxHeightMeters: coerceOptionalNumber(0),
  minWeightKg: coerceOptionalNumber(0),
  maxWeightKg: coerceOptionalNumber(0),
});

export const createPokemonSchema = z.object({
  name: z
    .string({ required_error: "Pokémon name is required." })
    .trim()
    .min(1, "Pokémon name cannot be empty.")
    .max(100, "Pokémon name is too long."),
  categoryId: z.coerce
    .number({ required_error: "categoryId is required." })
    .int("categoryId must be an integer.")
    .positive("categoryId must be a positive integer."),
  baseExperience: coerceOptionalInt(0).transform((v) => v ?? 0),
  heightMeters: coerceOptionalNumber(
    0,
    "heightMeters cannot be negative.",
  ).transform((v) => v ?? 0),
  weightKg: coerceOptionalNumber(0, "weightKg cannot be negative.").transform(
    (v) => v ?? 0,
  ),
  hp: coerceOptionalInt(0).transform((v) => v ?? 0),
  attack: coerceOptionalInt(0).transform((v) => v ?? 0),
  defense: coerceOptionalInt(0).transform((v) => v ?? 0),
  typesText: optionalTrimmedString(1).transform((v) => v ?? "Normal"),
  abilitiesText: optionalTrimmedString(1).transform((v) => v ?? "None"),
  movesText: optionalTrimmedString(1).transform((v) => v ?? "Tackle"),
  isCustom: optionalBooleanFromForm(true),
});

export const updatePokemonSchema = z
  .object({
    name: optionalTrimmedString(1, 100),
    categoryId: z
      .preprocess(
        emptyToUndefined,
        z.coerce
          .number()
          .int("categoryId must be an integer.")
          .positive("categoryId must be a positive integer."),
      )
      .optional(),
    baseExperience: coerceOptionalInt(0),
    heightMeters: coerceOptionalNumber(0, "heightMeters cannot be negative."),
    weightKg: coerceOptionalNumber(0, "weightKg cannot be negative."),
    hp: coerceOptionalInt(0),
    attack: coerceOptionalInt(0),
    defense: coerceOptionalInt(0),
    typesText: optionalTrimmedString(1),
    abilitiesText: optionalTrimmedString(1),
    movesText: optionalTrimmedString(1),
    isCustom: optionalBooleanFromForm(),
  })
  .transform((data) =>
    Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined),
    ),
  );
