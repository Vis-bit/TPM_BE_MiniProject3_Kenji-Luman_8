import { state } from "../data/state.js";
import {
  formatDexId,
  typeColors,
  splitText,
  resolveSpriteUrl,
} from "../utils/helpers.js";

function cloneTypeBadge(type, colors, badgeTpl) {
  const clone = badgeTpl.content.cloneNode(true);
  const span = clone.querySelector(".badge");
  span.textContent = type;
  span.style.background = colors.bg;
  span.style.color = colors.text;
  span.style.borderColor = colors.border;
  return clone;
}

function clonePokemonCard(pokemon, cardTpl, badgeTpl) {
  const clone = cardTpl.content.cloneNode(true);
  const types = splitText(pokemon.typesText || "Normal");
  const colors = typeColors(pokemon.typesText);

  const link = clone.querySelector(".pokemon-card-link");
  link.href = `detail?name=${encodeURIComponent(pokemon.name)}`;
  link.setAttribute("aria-label", `View ${pokemon.name} details`);

  clone.querySelector(".dex-id").textContent = formatDexId(
    pokemon.dexId,
    pokemon.id,
  );

  const customBadge = clone.querySelector(".custom-badge");
  customBadge.hidden = !pokemon.isCustom;

  const spriteImg = clone.querySelector(".sprite");
  const spritePlaceholder = clone.querySelector(".sprite-placeholder");
  const spriteUrl = resolveSpriteUrl(pokemon.spriteUrl);
  if (spriteUrl) {
    spriteImg.src = spriteUrl;
    spriteImg.alt = `${pokemon.name} sprite`;
    spriteImg.hidden = false;
    spritePlaceholder.hidden = true;
  } else {
    spriteImg.hidden = true;
    spritePlaceholder.hidden = false;
  }

  clone.querySelector(".pokemon-name").textContent = pokemon.name;

  const categoryLabel = clone.querySelector(".category-label");
  if (pokemon.category) {
    categoryLabel.textContent = pokemon.category.name;
    categoryLabel.hidden = false;
  }

  const typeList = clone.querySelector(".type-list");
  types.forEach((t) =>
    typeList.appendChild(cloneTypeBadge(t, colors, badgeTpl)),
  );

  clone.querySelector('[data-field="height"]').textContent =
    `${(pokemon.heightMeters ?? 0).toFixed(1)} m`;
  clone.querySelector('[data-field="weight"]').textContent =
    `${(pokemon.weightKg ?? 0).toFixed(1)} kg`;
  clone.querySelector('[data-field="hp"]').textContent = pokemon.hp ?? 0;
  clone.querySelector('[data-field="attack"]').textContent =
    pokemon.attack ?? 0;
  clone.querySelector('[data-field="defense"]').textContent =
    pokemon.defense ?? 0;

  return clone;
}

function renderPagination(container) {
  container.replaceChildren();
  const { pagination } = state;
  if (!pagination || pagination.totalPages <= 1) return;

  const btnTpl = document.getElementById("tpl-page-btn");
  const ellipsisTpl = document.getElementById("tpl-page-ellipsis");
  const { page, totalPages } = pagination;
  const fragment = document.createDocumentFragment();

  function addBtn(label, pg, isActive = false, ariaLabel = "") {
    const clone = btnTpl.content.cloneNode(true);
    const btn = clone.querySelector("button");
    btn.textContent = label;
    btn.dataset.page = pg;
    if (isActive) {
      btn.classList.add("active");
      btn.setAttribute("aria-current", "page");
    }
    if (ariaLabel) btn.setAttribute("aria-label", ariaLabel);
    fragment.appendChild(clone);
    return btn;
  }

  function addEllipsis() {
    fragment.appendChild(ellipsisTpl.content.cloneNode(true));
  }

  const prevBtn = addBtn("←", page - 1, false, "Previous page");
  prevBtn.disabled = page <= 1;

  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);

  if (start > 1) {
    addBtn("1", 1);
    if (start > 2) addEllipsis();
  }

  for (let i = start; i <= end; i++) {
    addBtn(String(i), i, i === page);
  }

  if (end < totalPages) {
    if (end < totalPages - 1) addEllipsis();
    addBtn(String(totalPages), totalPages);
  }

  const nextBtn = addBtn("→", page + 1, false, "Next page");
  nextBtn.disabled = page >= totalPages;

  container.appendChild(fragment);
}

function renderSkeletons(grid, count = 20) {
  const skeletonTpl = document.getElementById("tpl-skeleton");
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    fragment.appendChild(skeletonTpl.content.cloneNode(true));
  }
  grid.replaceChildren(fragment);
}

export function renderHome({
  grid,
  emptyStateEl,
  paginationEl,
  statusEl,
  resultsInfoEl,
}) {
  if (statusEl) {
    statusEl.hidden = true;
    statusEl.textContent = "";
    statusEl.className = "status";

    if (state.error) {
      statusEl.hidden = false;
      statusEl.classList.add("error");
      statusEl.textContent = state.error;
    } else if (state.successMsg) {
      statusEl.hidden = false;
      statusEl.classList.add("success");
      statusEl.textContent = state.successMsg;
    }
  }

  if (resultsInfoEl) {
    if (state.loading) {
      resultsInfoEl.textContent = "Loading…";
    } else if (!state.error) {
      const { totalCount, page, totalPages } = state.pagination || {};
      let txt = `${totalCount ?? 0} Pokémon`;
      if (totalPages > 1) txt += ` · Page ${page} of ${totalPages}`;
      resultsInfoEl.textContent = txt;
    } else {
      resultsInfoEl.textContent = "";
    }
  }

  if (grid) {
    if (state.loading) {
      if (emptyStateEl) emptyStateEl.hidden = true;
      grid.hidden = false;
      renderSkeletons(grid, 20);
      return;
    }

    if (!state.pokemon.length) {
      grid.replaceChildren();
      grid.hidden = true;
      if (emptyStateEl) emptyStateEl.hidden = false;
    } else {
      if (emptyStateEl) emptyStateEl.hidden = true;
      grid.hidden = false;

      const cardTpl = document.getElementById("tpl-pokemon-card");
      const badgeTpl = document.getElementById("tpl-type-badge");
      const fragment = document.createDocumentFragment();

      state.pokemon.forEach((p) => {
        fragment.appendChild(clonePokemonCard(p, cardTpl, badgeTpl));
      });
      grid.replaceChildren(fragment);
    }
  }

  if (paginationEl) renderPagination(paginationEl);
}
