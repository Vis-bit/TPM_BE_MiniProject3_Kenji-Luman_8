import { state } from "../data/state.js";
import {
  formatDexId,
  typeColors,
  splitText,
  resolveSpriteUrl,
} from "../utils/helpers.js";

function renderTagList(ulEl, items) {
  const tpl = document.getElementById("tpl-tag-item");
  const fragment = document.createDocumentFragment();
  items.forEach((item) => {
    const clone = tpl.content.cloneNode(true);
    clone.querySelector("li").textContent = item;
    fragment.appendChild(clone);
  });
  ulEl.replaceChildren(fragment);
}

function updateStatBar(valId, fillId, value, max = 255) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  const color = pct >= 70 ? "#15803d" : pct >= 40 ? "#2563eb" : "#b91c1c";

  document.getElementById(valId).textContent = value;
  const fill = document.getElementById(fillId);
  fill.style.width = `${pct}%`;
  fill.style.background = color;
}

export function renderDetail(userId) {
  const loadingEl = document.getElementById("detail-loading");
  const errorEl = document.getElementById("detail-error");
  const contentEl = document.getElementById("detail-content");
  const editBtn = document.getElementById("detail-edit-btn");
  const deleteBtn = document.getElementById("detail-delete-btn");

  if (state.detailLoading) {
    loadingEl.hidden = false;
    errorEl.hidden = true;
    contentEl.hidden = true;
    return;
  }

  if (state.detailError) {
    loadingEl.hidden = true;
    errorEl.hidden = false;
    contentEl.hidden = true;
    document.getElementById("detail-error-msg").textContent = state.detailError;
    return;
  }

  const p = state.detailPokemon;
  if (!p) return;

  if (!userId || p.userId !== Number(userId)) {
    const role = sessionStorage.getItem("role");
    if (role !== "ADMIN") {
      editBtn.hidden = true;
      deleteBtn.hidden = true;
    }
  }

  loadingEl.hidden = true;
  errorEl.hidden = true;
  contentEl.hidden = false;

  document.title = `${p.name} · PokeSearch`;

  const types = splitText(p.typesText || "Normal");
  const abilities = splitText(p.abilitiesText || "None");
  const moves = splitText(p.movesText || "Tackle");
  const colors = typeColors(p.typesText);

  // Hero band
  const heroBand = document.getElementById("hero-band");
  heroBand.style.background = colors.bg;
  heroBand.style.borderColor = colors.border;

  const formattedDexId = formatDexId(p.dexId, p.id);
  document.getElementById("detail-dex-id").textContent = formattedDexId;
  document.getElementById("detail-custom-badge").hidden = !p.isCustom;

  const catEl = document.getElementById("detail-category");
  if (p.category) {
    catEl.textContent = p.category.name;
    catEl.hidden = false;
  } else {
    catEl.hidden = true;
  }

  const nameEl = document.getElementById("detail-name");
  nameEl.style.color = colors.text;
  nameEl.textContent = p.name;

  // Type badges
  const typeListEl = document.getElementById("detail-type-list");
  const badgeTpl = document.getElementById("tpl-type-badge");
  const badgeFrag = document.createDocumentFragment();
  types.forEach((t) => {
    const clone = badgeTpl.content.cloneNode(true);
    const span = clone.querySelector(".badge");
    span.textContent = t;
    span.style.background = colors.bg;
    span.style.color = colors.text;
    span.style.borderColor = colors.border;
    badgeFrag.appendChild(clone);
  });
  typeListEl.replaceChildren(badgeFrag);

  // Sprite
  const spriteImg = document.getElementById("detail-sprite");
  const spritePlaceholder = document.getElementById(
    "detail-sprite-placeholder",
  );
  if (p.spriteUrl) {
    spriteImg.src = resolveSpriteUrl(p.spriteUrl);
    spriteImg.alt = `${p.name} sprite`;
    spriteImg.hidden = false;
    spritePlaceholder.hidden = true;
  } else {
    spriteImg.hidden = true;
    spritePlaceholder.hidden = false;
  }

  // Measurements
  document.getElementById("detail-height").textContent =
    `${(p.heightMeters ?? 0).toFixed(1)} m`;
  document.getElementById("detail-weight").textContent =
    `${(p.weightKg ?? 0).toFixed(1)} kg`;
  document.getElementById("detail-base-xp").textContent = p.baseExperience ?? 0;

  // Abilities & Moves
  renderTagList(document.getElementById("detail-abilities"), abilities);
  renderTagList(document.getElementById("detail-moves"), moves);

  // Base Stats
  updateStatBar("stat-hp-val", "stat-hp-fill", p.hp ?? 0);
  updateStatBar("stat-atk-val", "stat-atk-fill", p.attack ?? 0);
  updateStatBar("stat-def-val", "stat-def-fill", p.defense ?? 0);

  // Info
  document.getElementById("info-dex-id").textContent = formattedDexId;
  document.getElementById("info-source").textContent = p.isCustom
    ? "Custom"
    : "Official";
  document.getElementById("info-added").textContent = new Date(
    p.createdAt,
  ).toLocaleDateString();
}
