import { prisma } from "../src/utils/prisma.js";
import bcrypt from "bcryptjs";

const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2/pokemon";
const DEMO_PASSWORD = "password1!";

const SEED_USER = [
  { id: 1, username: "admin", email: "admin@demo.test", role: "ADMIN" },
  { id: 2, username: "ash", email: "ash.ketchum@gmail.com" },
];

const CATEGORIES = [
  {
    name: "Starter",
    description: "Classic partner Pokémon chosen at the start of a journey.",
  },
  {
    name: "Electric & Speed",
    description: "Fast, high-mobility Pokémon known for agility and spark.",
  },
  {
    name: "Powerhouse",
    description:
      "Heavy-hitting Pokémon with strong offensive or defensive stats.",
  },
  {
    name: "Mystic & Special",
    description: "Unique or rare Pokémon with notable abilities and traits.",
  },
];

// 20 PokéAPI Pokémon mapped to a category name
const SEED_POKEMON = [
  { name: "bulbasaur", category: "Starter" },
  { name: "ivysaur", category: "Starter" },
  { name: "venusaur", category: "Powerhouse" },
  { name: "charmander", category: "Starter" },
  { name: "charmeleon", category: "Starter" },
  { name: "charizard", category: "Powerhouse" },
  { name: "squirtle", category: "Starter" },
  { name: "wartortle", category: "Starter" },
  { name: "blastoise", category: "Powerhouse" },
  { name: "caterpie", category: "Starter" },
  { name: "pikachu", category: "Electric & Speed" },
  { name: "raichu", category: "Electric & Speed" },
  { name: "vulpix", category: "Mystic & Special" },
  { name: "jigglypuff", category: "Mystic & Special" },
  { name: "psyduck", category: "Mystic & Special" },
  { name: "machop", category: "Powerhouse" },
  { name: "geodude", category: "Powerhouse" },
  { name: "gengar", category: "Mystic & Special" },
  { name: "eevee", category: "Electric & Speed" },
  { name: "snorlax", category: "Powerhouse" },
];

const CUSTOM_SEED_POKEMON = [
  {
    dexId: 1026,
    name: "Phalanx",
    baseExperience: 213,
    heightMeters: 3,
    weightKg: 323,
    spriteUrl: "/pokemon_sprites/1/d2d21a71-744b-4adf-9386-930a0ed32e09.jpg",
    hp: 4329,
    attack: 12384,
    defense: 10323,
    typesText: "Knight",
    abilitiesText:
      "Invulnerability, Absolute Defense, Perseverance, Damage Nullification, Magic Nullification, Poison Resistance, Sleep Resistance",
    movesText: "Ground Splitter, Air Slash, Parry, Guard",
    isCustom: true,
    userId: 1,
    categoryName: "Powerhouse",
  },
  {
    dexId: 1027,
    name: "Metagross Ex",
    baseExperience: 210,
    heightMeters: 3.5,
    weightKg: 502,
    spriteUrl: "/pokemon_sprites/4/ef6f5fff-96a6-41c3-a0f7-e6fc9544b739.jpg",
    hp: 12020,
    attack: 88,
    defense: 8938,
    typesText: "Mecha",
    abilitiesText: "Complete Biological Resistance, Arrogance",
    movesText: "Barrier, Gift, Plasma Beam, Flight, Magnetic Field",
    isCustom: true,
    userId: 2,
    categoryName: "Powerhouse",
  },
];

function formatLabel(slug = "") {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function mapPokeApiToEntry(raw, categoryId) {
  const stats = {};
  for (const entry of raw.stats || []) {
    if (entry?.stat?.name) {
      stats[entry.stat.name] = entry.base_stat ?? 0;
    }
  }

  const typesText = (raw.types || [])
    .map((t) => formatLabel(t.type?.name || ""))
    .filter(Boolean)
    .join(", ");

  const abilitiesText = (raw.abilities || [])
    .map((a) => formatLabel(a.ability?.name || ""))
    .filter(Boolean)
    .join(", ");

  const movesText = (raw.moves || [])
    .slice(0, 4)
    .map((m) => formatLabel(m.move?.name || ""))
    .filter(Boolean)
    .join(", ");

  // PokéAPI returns height in decimeters (1 m = 10 dm) and weight in hectograms (1 kg = 10 hg)
  const heightMeters = Number(((raw.height ?? 0) / 10).toFixed(2));
  const weightKg = Number(((raw.weight ?? 0) / 10).toFixed(2));

  return {
    dexId: raw.id ?? null,
    name: formatLabel(raw.name || ""),
    baseExperience: Number(raw.base_experience ?? 0),
    heightMeters,
    weightKg,
    spriteUrl:
      raw.sprites?.other?.["official-artwork"]?.front_default ||
      raw.sprites?.front_default ||
      null,
    hp: Number(stats.hp ?? 0),
    attack: Number(stats.attack ?? 0),
    defense: Number(stats.defense ?? 0),
    typesText: typesText || "Normal",
    abilitiesText: abilitiesText || "None",
    movesText: movesText || "Tackle",
    isCustom: false,
    categoryId,
  };
}

async function fetchPokemonFromApi(name) {
  const response = await fetch(
    `${POKEAPI_BASE_URL}/${encodeURIComponent(name)}`,
  );
  if (!response.ok) {
    throw new Error(`PokéAPI returned ${response.status} for "${name}"`);
  }
  return response.json();
}

async function seed() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const user of SEED_USER) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: { username: user.username, passwordHash: passwordHash },
      create: {
        username: user.username,
        email: user.email,
        role: user.role || "USER",
        passwordHash: passwordHash,
      },
    });
  }

  console.log("Seeding categories...");
  const categoryMap = new Map();

  for (const cat of CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { name: cat.name },
      update: { description: cat.description },
      create: cat,
    });
    categoryMap.set(cat.name, record.id);
  }

  console.log(`Fetching ${SEED_POKEMON.length} Pokémon from PokéAPI...`);
  let seededCount = 0;

  for (const item of SEED_POKEMON) {
    const categoryId = categoryMap.get(item.category);
    const rawPokemon = await fetchPokemonFromApi(item.name);
    const data = mapPokeApiToEntry(rawPokemon, categoryId);

    await prisma.pokemonEntry.upsert({
      where: { name: data.name },
      update: data,
      create: data,
    });

    seededCount += 1;
  }

  console.log(`Seeding ${CUSTOM_SEED_POKEMON.length} custom Pokémon...`);
  for (const custom of CUSTOM_SEED_POKEMON) {
    const categoryId = categoryMap.get(custom.categoryName);
    const { categoryName, ...entryData } = custom;

    await prisma.pokemonEntry.upsert({
      where: { name: entryData.name },
      update: {
        ...entryData,
        categoryId,
      },
      create: {
        ...entryData,
        categoryId,
      },
    });

    seededCount += 1;
  }

  console.log(
    `Seed completed: ${SEED_USER.length} users, ${CATEGORIES.length} categories, ${seededCount} Pokémon entries.`,
  );
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
