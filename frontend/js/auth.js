const Auth = (() => {
  const TOKEN_KEY = "zephyr_token";
  const USER_KEY = "zephyr_user";

  const login = (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.location.href = "index.html";
  };

  const isLoggedIn = () => !!localStorage.getItem(TOKEN_KEY);
  const getToken = () => localStorage.getItem(TOKEN_KEY);
  const getUser = () => {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  };

  const getAuthHeaders = () => {
    const token = getToken();
    return token
      ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
      : { "Content-Type": "application/json" };
  };

  const updateNavbar = () => {
    const authButtons = document.getElementById("authButtons");
    const userMenu = document.getElementById("userMenu");
    const userGreeting = document.getElementById("userGreeting");
    const logoutBtn = document.getElementById("logoutBtn");

    if (isLoggedIn()) {
      const user = getUser();
      if (authButtons) authButtons.classList.add("hidden");
      if (userMenu) userMenu.classList.remove("hidden");
      if (userGreeting && user) userGreeting.textContent = `Hi, ${user.username}`;
    } else {
      if (authButtons) authButtons.classList.remove("hidden");
      if (userMenu) userMenu.classList.add("hidden");
    }
    if (logoutBtn) logoutBtn.addEventListener("click", logout);
  };

  return { login, logout, isLoggedIn, getToken, getUser, getAuthHeaders, updateNavbar };
})();

const ThemeManager = (() => {
  const THEME_KEY = "zephyr_theme";

  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    const icon = document.getElementById("themeIcon");
    if (icon) icon.textContent = theme === "dark" ? "🌙" : "☀️";
    localStorage.setItem(THEME_KEY, theme);
  };

  const init = () => {
    const saved = localStorage.getItem(THEME_KEY) || "dark";
    applyTheme(saved);
    const toggle = document.getElementById("themeToggle");
    if (toggle) {
      toggle.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        applyTheme(current === "dark" ? "light" : "dark");
      });
    }
  };

  return { init, applyTheme };
})();

const initHamburger = () => {
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");
  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("open");
      navLinks.classList.toggle("open");
    });
  }
};

const initNavbarScroll = () => {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 10);
  });
};

document.addEventListener("DOMContentLoaded", () => {
  ThemeManager.init();
  Auth.updateNavbar();
  initHamburger();
  initNavbarScroll();
});