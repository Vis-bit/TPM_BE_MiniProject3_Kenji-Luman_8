import { state, setState } from "./data/state.js";
import {
  fetchPokemonByName,
  updatePokemon,
  deletePokemon,
  fetchCategories,
} from "./api/pokemon.js";
import { renderDetail } from "./ui/renderDetail.js";
import {
  populateCategorySelects,
  showDialog,
  hideDialog,
  bindDialogDismiss,
} from "./ui/renderModal.js";

const editBtn = document.getElementById("detail-edit-btn");
const deleteBtn = document.getElementById("detail-delete-btn");
const editModal = document.getElementById("edit-modal");
const deleteModal = document.getElementById("delete-modal");
const editModalClose = document.getElementById("edit-modal-close");
const deleteModalClose = document.getElementById("delete-modal-close");
const editModalCancel = document.getElementById("edit-modal-cancel");
const deleteModalCancel = document.getElementById("delete-modal-cancel");
const editForm = document.getElementById("edit-form");
const deleteForm = document.getElementById("delete-form");
const editModalStatus = document.getElementById("edit-modal-status");
const deleteModalStatus = document.getElementById("delete-modal-status");
const editCategoryId = document.getElementById("edit-categoryId");
const deletePokemonName = document.getElementById("delete-pokemon-name");

function openEditModal(pokemon) {
  if (!pokemon) return;

  showDialog(editModal);

  editForm["edit-name"].value = pokemon.name ?? "";
  editForm["edit-categoryId"].value = pokemon.categoryId ?? "";
  editForm["edit-types"].value = pokemon.typesText ?? "";
  editForm["edit-baseXp"].value = pokemon.baseExperience ?? 0;
  editForm["edit-height"].value = pokemon.heightMeters ?? 0;
  editForm["edit-weight"].value = pokemon.weightKg ?? 0;
  editForm["edit-hp"].value = pokemon.hp ?? 0;
  editForm["edit-attack"].value = pokemon.attack ?? 0;
  editForm["edit-defense"].value = pokemon.defense ?? 0;
  editForm["edit-sprite"].value = "";
  editForm["edit-abilities"].value = pokemon.abilitiesText ?? "";
  editForm["edit-moves"].value = pokemon.movesText ?? "";

  editForm.dataset.originalName = pokemon.name;
}

editBtn?.addEventListener("click", () => openEditModal(state.detailPokemon));
bindDialogDismiss(editModal, editModalClose, editModalCancel);

deleteBtn?.addEventListener("click", () => {
  if (deletePokemonName && state.detailPokemon) {
    deletePokemonName.textContent = state.detailPokemon.name;
  }
  showDialog(deleteModal);
});
bindDialogDismiss(deleteModal, deleteModalClose, deleteModalCancel);

deleteForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const pokemon = state.detailPokemon;
  if (!pokemon) return;

  deleteModalStatus.hidden = true;
  deleteModalStatus.textContent = "";

  const submitBtn = deleteForm.querySelector("[type=submit]");
  submitBtn.disabled = true;
  submitBtn.textContent = "Deleting…";

  try {
    await deletePokemon(pokemon.name);
    window.location.href = "index.html";
  } catch (err) {
    deleteModalStatus.hidden = false;
    deleteModalStatus.className = "status error modal-status";
    deleteModalStatus.textContent = err.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Delete";
  }
});

editForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  editModalStatus.hidden = true;
  editModalStatus.textContent = "";

  const submitBtn = editForm.querySelector("[type=submit]");
  submitBtn.disabled = true;
  submitBtn.textContent = "Saving…";

  try {
    const originalName = editForm.dataset.originalName;
    const patch = {};

    const name = editForm["edit-name"].value.trim();
    if (name) patch.name = name;

    const catId = editForm["edit-categoryId"].value;
    if (catId) patch.categoryId = Number(catId);

    const types = editForm["edit-types"].value.trim();
    if (types) patch.typesText = types;

    const baseXp = editForm["edit-baseXp"].value;
    if (baseXp !== "") patch.baseExperience = Number(baseXp);

    const height = editForm["edit-height"].value;
    if (height !== "") patch.heightMeters = Number(height);

    const weight = editForm["edit-weight"].value;
    if (weight !== "") patch.weightKg = Number(weight);

    const hp = editForm["edit-hp"].value;
    if (hp !== "") patch.hp = Number(hp);

    const attack = editForm["edit-attack"].value;
    if (attack !== "") patch.attack = Number(attack);

    const defense = editForm["edit-defense"].value;
    if (defense !== "") patch.defense = Number(defense);

    const abilities = editForm["edit-abilities"].value.trim();
    if (abilities) patch.abilitiesText = abilities;

    const moves = editForm["edit-moves"].value.trim();
    if (moves) patch.movesText = moves;

    const file = editForm["edit-sprite"]?.files?.[0];
    let payload = patch;
    if (file) {
      const fd = new FormData();
      for (const [k, v] of Object.entries(patch)) fd.append(k, String(v));
      fd.append("sprite", file);
      payload = fd;
    }

    const result = await updatePokemon(originalName, payload);
    hideDialog(editModal);

    if (result.data.name !== originalName) {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("name", result.data.name);
      window.history.replaceState({}, "", nextUrl);
    }

    setState({ detailPokemon: result.data });
    renderDetail(sessionStorage.getItem("userId"));
  } catch (err) {
    editModalStatus.hidden = false;
    editModalStatus.className = "status error modal-status";
    editModalStatus.textContent = err.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Save changes";
  }
});

async function boot() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get("name");

  if (!name) {
    setState({ detailLoading: false, detailError: "No Pokémon specified." });
    renderDetail();
    return;
  }

  const categoriesPromise = fetchCategories()
    .then((res) => {
      setState({ categories: res.data || [] });
      if (editCategoryId) {
        populateCategorySelects([editCategoryId], state.categories);
      }
    })
    .catch(() => {});

  setState({ detailLoading: true, detailError: null, detailPokemon: null });
  renderDetail();

  try {
    const [res] = await Promise.all([
      fetchPokemonByName(name),
      categoriesPromise,
    ]);
    setState({ detailLoading: false, detailPokemon: res.data });
  } catch (err) {
    setState({ detailLoading: false, detailError: err.message });
  }

  renderDetail(sessionStorage.getItem("userId"));
}

boot();
