import renderNav from "./ui/renderNav.js";

const username = sessionStorage.getItem("username");
renderNav(username);

const logoutBtn = document.getElementById("logout-btn");
logoutBtn?.addEventListener("click", () => {
  localStorage.removeItem("auth_token");
  sessionStorage.clear();
  window.location.replace("/login.html");
});
