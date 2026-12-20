import { state, setState } from "./data/state.js";
import { listPokemon, createPokemon, fetchCategories } from "./api/pokemon.js";
import { renderHome } from "./ui/renderHome.js";
import {
  populateCategorySelects,
  showDialog,
  hideDialog,
  bindDialogDismiss,
} from "./ui/renderModal.js";

const PAGE_SIZE = 20;

const grid = document.getElementById("pokemon-grid");
const emptyStateEl = document.getElementById("empty-state");
const paginationEl = document.getElementById("pagination");
const statusEl = document.getElementById("home-status");
const resultsInfoEl = document.getElementById("results-info");

const searchForm = document.getElementById("search-form");
const fName = document.getElementById("f-name");
const fCategory = document.getElementById("f-category");
const fCategoryId = document.getElementById("f-categoryId");
const fIsCustom = document.getElementById("f-isCustom");
const fMinH = document.getElementById("f-minHeight");
const fMaxH = document.getElementById("f-maxHeight");
const fMinW = document.getElementById("f-minWeight");
const fMaxW = document.getElementById("f-maxWeight");
const clearBtn = document.getElementById("clear-btn");

const addBtn = document.getElementById("add-btn");
const addModal = document.getElementById("add-modal");
const modalClose = document.getElementById("modal-close");
const modalCancel = document.getElementById("modal-cancel");
const addForm = document.getElementById("add-form");
const modalStatus = document.getElementById("modal-status");
const addCategoryId = document.getElementById("add-categoryId");

async function loadPokemon(filters, pageNum) {
  setState({ loading: true, error: null });
  renderHome({ grid, emptyStateEl, paginationEl, statusEl, resultsInfoEl });

  try {
    const res = await listPokemon({
      filters,
      page: pageNum,
      pageSize: PAGE_SIZE,
    });

    setState({
      pokemon: res.data || [],
      pagination: res.pagination || {
        page: pageNum,
        totalPages: 1,
        totalCount: res.count || 0,
      },
      loading: false,
    });
  } catch (err) {
    setState({ loading: false, error: err.message, pokemon: [] });
  }

  renderHome({ grid, emptyStateEl, paginationEl, statusEl, resultsInfoEl });
}

function readFilters() {
  return {
    name: fName?.value.trim() ?? "",
    category: fCategory?.value.trim() ?? "",
    categoryId: fCategoryId?.value ?? "",
    isCustom: fIsCustom?.value ?? "",
    minHeightMeters: fMinH?.value ?? "",
    maxHeightMeters: fMaxH?.value ?? "",
    minWeightKg: fMinW?.value ?? "",
    maxWeightKg: fMaxW?.value ?? "",
  };
}

searchForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const filters = readFilters();
  setState({ filters, currentPage: 1, successMsg: null });
  loadPokemon(filters, 1);
});

clearBtn?.addEventListener("click", () => {
  searchForm?.reset();
  setState({ filters: null, currentPage: 1, successMsg: null });
  loadPokemon(null, 1);
});

paginationEl?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-page]");
  if (!btn || btn.disabled) return;
  const page = Number(btn.dataset.page);
  setState({
    currentPage: page,
    pagination: { ...state.pagination, page },
    successMsg: null,
  });
  loadPokemon(state.filters, page);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

addBtn?.addEventListener("click", () => showDialog(addModal));
bindDialogDismiss(addModal, modalClose, modalCancel);

function buildCreatePayload(form) {
  const file = form["add-sprite"]?.files?.[0];
  const fields = {
    name: form["add-name"].value.trim(),
    categoryId: String(Number(form["add-categoryId"].value)),
    baseExperience: String(Number(form["add-baseXp"].value) || 0),
    heightMeters: String(Number(form["add-height"].value) || 0),
    weightKg: String(Number(form["add-weight"].value) || 0),
    hp: String(Number(form["add-hp"].value) || 0),
    attack: String(Number(form["add-attack"].value) || 0),
    defense: String(Number(form["add-defense"].value) || 0),
    typesText: form["add-types"].value.trim() || "Normal",
    abilitiesText: form["add-abilities"].value.trim() || "None",
    movesText: form["add-moves"].value.trim() || "Tackle",
    isCustom: "true",
  };

  if (!file) {
    return {
      ...fields,
      categoryId: Number(fields.categoryId),
      baseExperience: Number(fields.baseExperience),
      heightMeters: Number(fields.heightMeters),
      weightKg: Number(fields.weightKg),
      hp: Number(fields.hp),
      attack: Number(fields.attack),
      defense: Number(fields.defense),
      isCustom: true,
    };
  }

  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  fd.append("sprite", file);
  return fd;
}

addForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  modalStatus.hidden = true;
  modalStatus.textContent = "";

  const submitBtn = addForm.querySelector("[type=submit]");
  submitBtn.disabled = true;
  submitBtn.textContent = "Creating…";

  try {
    const payload = buildCreatePayload(addForm);
    const result = await createPokemon(payload);
    hideDialog(addModal);
    addForm.reset();
    setState({
      successMsg: `"${result.data.name}" was added successfully.`,
    });

    await loadPokemon(state.filters, state.currentPage || 1);

    setTimeout(() => {
      setState({ successMsg: null });
      renderHome({ grid, emptyStateEl, paginationEl, statusEl, resultsInfoEl });
    }, 4000);
  } catch (err) {
    modalStatus.hidden = false;
    modalStatus.className = "status error modal-status";
    modalStatus.textContent = err.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Create Pokémon";
  }
});

async function boot() {
  try {
    const res = await fetchCategories({ pageSize: 100 });
    setState({ categories: res.data || [] });
    populateCategorySelects(
      [fCategoryId, addCategoryId].filter(Boolean),
      state.categories,
    );
  } catch {}

  loadPokemon(null, 1);
}

boot();
