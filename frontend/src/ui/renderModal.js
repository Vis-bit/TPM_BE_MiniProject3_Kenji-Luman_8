export function populateCategorySelects(selects, categories) {
  const optionTpl = document.getElementById("tpl-select-option");
  if (!optionTpl) return;

  selects.forEach((sel) => {
    while (sel.options.length > 1) sel.remove(1);

    const fragment = document.createDocumentFragment();
    categories.forEach((c) => {
      const clone = optionTpl.content.cloneNode(true);
      const opt = clone.querySelector("option");
      opt.value = c.id;
      opt.textContent = c.name;
      fragment.appendChild(clone);
    });
    sel.appendChild(fragment);
  });
}

export function showDialog(dialog) {
  if (!dialog || dialog.open) return;

  const form = dialog.querySelector("form");
  if (form) form.reset();

  const errorEl = dialog.querySelector(".modal-status");
  if (errorEl) {
    errorEl.hidden = true;
    errorEl.textContent = "";
  }

  dialog.showModal();
}

export function hideDialog(dialog) {
  if (dialog?.open) dialog.close();
}

export function bindDialogDismiss(dialog, ...closeButtons) {
  if (!dialog) return;

  closeButtons.forEach((btn) => {
    btn?.addEventListener("click", () => hideDialog(dialog));
  });

  // Close when clicking the native backdrop outside the dialog box
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) hideDialog(dialog);
  });
}
