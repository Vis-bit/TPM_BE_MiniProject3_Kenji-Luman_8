import { api } from "../utils/api.js";

export const fetchCategories = (params = { pageSize: 100 }) =>
  api({ url: "/categories", params });

export const listPokemon = ({ filters, page, pageSize }) => {
  const hasFilter =
    filters &&
    Object.values(filters).some(
      (v) => v !== "" && v !== null && v !== undefined,
    );

  return api({
    url: hasFilter ? "/pokemon/search" : "/pokemon",
    params: hasFilter ? { ...filters, page, pageSize } : { page, pageSize },
  });
};

export const fetchPokemonByName = (name) =>
  api({ url: `/pokemon/${encodeURIComponent(name)}` });

export const createPokemon = (payload) =>
  api({ url: "/pokemon", method: "POST", data: payload });

export const updatePokemon = (name, payload) =>
  api({
    url: `/pokemon/${encodeURIComponent(name)}`,
    method: "PATCH", // swap to "PUT" if your backend expects PUT
    data: payload,
  });

export const deletePokemon = (name) =>
  api({
    url: `/pokemon/${encodeURIComponent(name)}`,
    method: "DELETE",
  });
