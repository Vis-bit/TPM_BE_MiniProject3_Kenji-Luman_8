export default function renderNav(username) {
  if (username === undefined || username === "" || username === null) {
    username = "Trainer";
  }

  const nav = document.createElement("nav");
  nav.id = "navbar";

  const brand = document.createElement("a");
  brand.className = "brand";
  brand.href = "/";
  const brandImg = document.createElement("img");
  brandImg.src = "public/favicon.svg";
  brandImg.alt = "pokesearch_icon";
  const usernameEl = document.createElement("p");
  usernameEl.textContent = username;
  brand.append(brandImg, usernameEl);

  const userActions = document.createElement("div");
  userActions.className = "user-actions";
  const logoutBtn = document.createElement("button");
  logoutBtn.id = "logout-btn";
  logoutBtn.className = "btn-logout";
  logoutBtn.textContent = "Logout";
  userActions.append(logoutBtn);

  nav.append(brand, userActions);

  document.body.prepend(nav);
}
