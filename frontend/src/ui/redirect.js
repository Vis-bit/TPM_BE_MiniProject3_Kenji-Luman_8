const TOKEN_KEY = "auth_token";

function isTokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return typeof payload.exp === "number" && payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

function isAuthenticated() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token || isTokenExpired(token)) {
    localStorage.removeItem(TOKEN_KEY);
    return false;
  }
  return true;
}

function redirectIfUnauthenticated() {
  if (!isAuthenticated()) {
    window.location.replace("/login.html");
  }
}

redirectIfUnauthenticated();
