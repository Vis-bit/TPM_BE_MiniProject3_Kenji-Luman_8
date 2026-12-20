import config from "./config.js";

const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "PokeSearch API",
    version: "1.2.0",
    description:
      "Express + Prisma + MySQL API for searching Pokémon, managing entries by unique name, and browsing categories with Zod validation.",
  },
  servers: [
    {
      url: `http://localhost:${config.port}`,
      description: "Local development server",
    },
  ],
  security: [
    {
      bearer: [],
    },
  ],
  components: {
    securitySchemes: {
      bearer: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      User: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          username: { type: "string", example: "ash" },
          email: { type: "string", example: "ash.ketchum@gmail.com" },
          role: { type: "string", enum: ["ADMIN", "USER"] },
        },
      },
      RegisterUser: {
        type: "object",
        properties: {
          username: { type: "string", example: "ash" },
          email: { type: "string", example: "ash.ketchum@gmail.com" },
          password: { type: "string", example: "password123" },
        },
      },
      LoginUser: {
        type: "object",
        properties: {
          identifier: {
            type: "string",
            example: "ash",
          },
          password: { type: "string", example: "password1!" },
        },
      },
      Category: {
        type: "object",
        properties: {
          id: { type: "integer", example: 2 },
          name: { type: "string", example: "Electric & Speed" },
          description: {
            type: "string",
            nullable: true,
            example: "Fast, high-mobility Pokémon known for agility and spark.",
          },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      CategoryWithCount: {
        allOf: [
          { $ref: "#/components/schemas/Category" },
          {
            type: "object",
            properties: {
              _count: {
                type: "object",
                properties: {
                  pokemons: { type: "integer", example: 3 },
                },
              },
            },
          },
        ],
      },
      PokemonEntry: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          dexId: { type: "integer", nullable: true, example: 25 },
          name: { type: "string", example: "Pikachu" },
          baseExperience: { type: "integer", example: 112 },
          heightMeters: { type: "number", format: "float", example: 0.4 },
          weightKg: { type: "number", format: "float", example: 6.0 },
          spriteUrl: {
            type: "string",
            nullable: true,
            example: "/pokemon_sprites/2/abc123.png",
          },
          hp: { type: "integer", example: 35 },
          attack: { type: "integer", example: 55 },
          defense: { type: "integer", example: 40 },
          typesText: { type: "string", example: "Electric" },
          abilitiesText: { type: "string", example: "Static, Lightning Rod" },
          movesText: { type: "string", example: "Thunder Shock, Quick Attack" },
          isCustom: { type: "boolean", example: false },
          userId: { type: "integer", example: 2 },
          categoryId: { type: "integer", example: 2 },
          category: { $ref: "#/components/schemas/Category" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      CategoryDetail: {
        allOf: [
          { $ref: "#/components/schemas/Category" },
          {
            type: "object",
            properties: {
              pokemons: {
                type: "array",
                items: { $ref: "#/components/schemas/PokemonEntry" },
              },
            },
          },
        ],
      },
      Pagination: {
        type: "object",
        properties: {
          page: { type: "integer", example: 1 },
          pageSize: { type: "integer", example: 10 },
          totalCount: { type: "integer", example: 20 },
          totalPages: { type: "integer", example: 2 },
        },
      },
      PaginatedPokemonResponse: {
        type: "object",
        properties: {
          count: { type: "integer", example: 10 },
          pagination: { $ref: "#/components/schemas/Pagination" },
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/PokemonEntry" },
          },
        },
      },
      PaginatedCategoriesResponse: {
        type: "object",
        properties: {
          count: { type: "integer", example: 4 },
          pagination: { $ref: "#/components/schemas/Pagination" },
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/CategoryWithCount" },
          },
        },
      },
      CreatePokemonInput: {
        type: "object",
        required: ["name", "categoryId"],
        properties: {
          name: { type: "string", example: "Pikachu" },
          categoryId: { type: "integer", example: 2 },
          baseExperience: { type: "integer", example: 112 },
          heightMeters: { type: "number", format: "float", example: 0.4 },
          weightKg: { type: "number", format: "float", example: 6.0 },
          sprite: {
            type: "string",
            format: "binary",
            description: "Optional sprite image file (JPEG, PNG, WEBP, SVG; max 5 MB)",
          },
          hp: { type: "integer", example: 35 },
          attack: { type: "integer", example: 55 },
          defense: { type: "integer", example: 40 },
          typesText: { type: "string", example: "Electric" },
          abilitiesText: { type: "string", example: "Static, Lightning Rod" },
          movesText: { type: "string", example: "Thunder Shock, Quick Attack" },
          isCustom: { type: "boolean", example: true },
        },
      },
      UpdatePokemonInput: {
        type: "object",
        minProperties: 1,
        properties: {
          name: { type: "string", example: "Pikachu Custom" },
          categoryId: { type: "integer", example: 2 },
          baseExperience: { type: "integer", example: 120 },
          heightMeters: { type: "number", format: "float", example: 0.5 },
          weightKg: { type: "number", format: "float", example: 6.5 },
          sprite: {
            type: "string",
            format: "binary",
            description: "Replacement sprite image file (JPEG, PNG, WEBP, SVG; max 5 MB)",
          },
          hp: { type: "integer", example: 40 },
          attack: { type: "integer", example: 60 },
          defense: { type: "integer", example: 45 },
          typesText: { type: "string", example: "Electric" },
          abilitiesText: { type: "string", example: "Static" },
          movesText: { type: "string", example: "Thunderbolt" },
          isCustom: { type: "boolean", example: true },
        },
      },
      ValidationErrorResponse: {
        type: "object",
        properties: {
          error: { type: "string", example: "Validation failed." },
          issues: {
            type: "array",
            items: {
              type: "object",
              properties: {
                path: { type: "string", example: "categoryId" },
                message: {
                  type: "string",
                  example: "categoryId must be a positive integer.",
                },
              },
            },
          },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          error: {
            type: "string",
            example: 'A Pokémon with the name "Pikachu" already exists.',
          },
        },
      },
    },
  },
  paths: {
    "/api/auth/register": {
      post: {
        security: [],
        tags: ["Auth"],
        summary: "Register user",
        description:
          "Validates request body using zod, automatically assigns id and createdAt",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/RegisterUser",
              },
            },
          },
        },
        responses: {
          201: {
            description: "User created successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "User created successfully",
                    },
                    data: { $ref: "#/components/schemas/User" },
                    warnings: {
                      type: "array",
                      items: { type: "string" },
                      example: [],
                    },
                  },
                },
              },
            },
          },
          400: {
            description: "Zod validation failed",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
          409: {
            description: "Username or email already taken",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          500: {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/auth/login": {
      post: {
        security: [],
        tags: ["Auth"],
        summary: "Login user",
        description: "Validates request body using zod",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/LoginUser",
              },
            },
          },
        },
        responses: {
          200: {
            description: "Login successful",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "Login successful",
                    },
                    token: {
                      type: "string",
                      example:
                        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNzA4MzQ1MTIzLCJleHAiOjE3MDgzNTUxMjN9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
                    },
                    data: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          400: {
            description: "Zod validation failed",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
          401: {
            description: "Incorrect username/email or password",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          500: {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/pokemon": {
      get: {
        tags: ["Pokémon"],
        summary: "Get all Pokémon with pagination",
        parameters: [
          {
            in: "query",
            name: "page",
            required: false,
            schema: { type: "integer", minimum: 1, default: 1 },
            description: "Page number (1-indexed).",
            example: 1,
          },
          {
            in: "query",
            name: "pageSize",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 10 },
            description: "Number of items per page.",
            example: 10,
          },
        ],
        responses: {
          200: {
            description: "Paginated Pokémon entries",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/PaginatedPokemonResponse",
                },
              },
            },
          },
          400: {
            description: "Query validation failed",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
          500: {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      post: {
        tags: ["Pokémon"],
        summary: "Create a new Pokémon entry",
        description:
          "Validates request body with Zod (using heightMeters and weightKg), auto-assigns the next dexId above PokéAPI, and enforces unique name and dexId.",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: { $ref: "#/components/schemas/CreatePokemonInput" },
            },
          },
        },
        responses: {
          201: {
            description: "Pokémon created successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "Pokémon created successfully.",
                    },
                    data: { $ref: "#/components/schemas/PokemonEntry" },
                  },
                },
              },
            },
          },
          400: {
            description:
              "Zod validation failed or referenced category does not exist",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
          409: {
            description: "Duplicate Pokémon name or dexId",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          500: {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/pokemon/search": {
      get: {
        tags: ["Pokémon"],
        summary: "Search Pokémon using query filters with pagination",
        parameters: [
          {
            in: "query",
            name: "name",
            required: false,
            schema: { type: "string" },
            description: "Partial Pokémon name to search for.",
            example: "char",
          },
          {
            in: "query",
            name: "category",
            required: false,
            schema: { type: "string" },
            description: "Partial category name to filter by.",
            example: "Powerhouse",
          },
          {
            in: "query",
            name: "categoryId",
            required: false,
            schema: { type: "integer", minimum: 1 },
            description: "Exact category ID to filter by.",
            example: 3,
          },
          {
            in: "query",
            name: "isCustom",
            required: false,
            schema: { type: "boolean" },
            description: "Filter custom vs. seeded entries.",
            example: false,
          },
          {
            in: "query",
            name: "minHeightMeters",
            required: false,
            schema: { type: "number", minimum: 0 },
            description: "Minimum height in meters.",
            example: 0.5,
          },
          {
            in: "query",
            name: "maxHeightMeters",
            required: false,
            schema: { type: "number", minimum: 0 },
            description: "Maximum height in meters.",
            example: 2.0,
          },
          {
            in: "query",
            name: "minWeightKg",
            required: false,
            schema: { type: "number", minimum: 0 },
            description: "Minimum weight in kilograms.",
            example: 10,
          },
          {
            in: "query",
            name: "maxWeightKg",
            required: false,
            schema: { type: "number", minimum: 0 },
            description: "Maximum weight in kilograms.",
            example: 100,
          },
          {
            in: "query",
            name: "page",
            required: false,
            schema: { type: "integer", minimum: 1, default: 1 },
            description: "Page number (1-indexed).",
            example: 1,
          },
          {
            in: "query",
            name: "pageSize",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 10 },
            description: "Number of items per page.",
            example: 10,
          },
        ],
        responses: {
          200: {
            description: "Paginated matching Pokémon entries",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/PaginatedPokemonResponse",
                },
              },
            },
          },
          400: {
            description: "Query validation failed",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
          500: {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/pokemon/{name}": {
      get: {
        tags: ["Pokémon"],
        summary: "Get a single Pokémon by unique name",
        parameters: [
          {
            in: "path",
            name: "name",
            required: true,
            schema: { type: "string" },
            example: "Pikachu",
          },
        ],
        responses: {
          200: {
            description: "Pokémon entry found",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: { $ref: "#/components/schemas/PokemonEntry" },
                  },
                },
              },
            },
          },
          400: {
            description: "Invalid name parameter",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
          404: {
            description: "No Pokémon found with that name",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          500: {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      patch: {
        tags: ["Pokémon"],
        summary: "Update a Pokémon entry by unique name",
        parameters: [
          {
            in: "path",
            name: "name",
            required: true,
            schema: { type: "string" },
            example: "Pikachu",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: { $ref: "#/components/schemas/UpdatePokemonInput" },
            },
          },
        },
        responses: {
          200: {
            description: "Pokémon updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "Pokémon updated successfully.",
                    },
                    data: { $ref: "#/components/schemas/PokemonEntry" },
                  },
                },
              },
            },
          },
          400: {
            description:
              "Validation failed or referenced category does not exist",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
          403: {
            description: "Not authorized to edit this Pokémon",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "No Pokémon found with that name",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          409: {
            description: "Updated name already exists",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          500: {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      delete: {
        tags: ["Pokémon"],
        summary: "Delete a Pokémon entry by unique name",
        parameters: [
          {
            in: "path",
            name: "name",
            required: true,
            schema: { type: "string" },
            example: "Pikachu",
          },
        ],
        responses: {
          200: {
            description: "Pokémon deleted successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "Pokémon deleted successfully.",
                    },
                  },
                },
              },
            },
          },
          400: {
            description: "Invalid name parameter",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
          403: {
            description: "Not authorized to delete this Pokémon",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "No Pokémon found with that name",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          500: {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/categories": {
      get: {
        tags: ["Categories"],
        summary:
          "List Pokémon categories with optional name filter and pagination",
        parameters: [
          {
            in: "query",
            name: "name",
            required: false,
            schema: { type: "string" },
            description: "Partial category name to filter results.",
            example: "Starter",
          },
          {
            in: "query",
            name: "page",
            required: false,
            schema: { type: "integer", minimum: 1, default: 1 },
            description: "Page number (1-indexed).",
            example: 1,
          },
          {
            in: "query",
            name: "pageSize",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 10 },
            description: "Number of items per page.",
            example: 10,
          },
        ],
        responses: {
          200: {
            description: "Paginated categories list",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/PaginatedCategoriesResponse",
                },
              },
            },
          },
          400: {
            description: "Query validation failed",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
          500: {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/categories/{id}": {
      get: {
        tags: ["Categories"],
        summary: "Get a category and its Pokémon entries by ID",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          200: {
            description: "Category details with Pokémon entries",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: { $ref: "#/components/schemas/CategoryDetail" },
                  },
                },
              },
            },
          },
          400: {
            description: "Invalid ID parameter",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
          404: {
            description: "Category not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          500: {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
  },
};

export default swaggerSpec;
