document.addEventListener("DOMContentLoaded", () => {
  if (Auth.isLoggedIn()) { window.location.href = "index.html"; return; }

  const form = document.getElementById("loginForm");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const togglePass = document.getElementById("togglePassword");
  const loginBtn = document.getElementById("loginBtn");
  const loginBtnText = document.getElementById("loginBtnText");
  const loginSpinner = document.getElementById("loginSpinner");
  const authAlert = document.getElementById("authAlert");

  togglePass.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    togglePass.textContent = isPassword ? "🙈" : "👁️";
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if (!email || !password) { showAlert("Please fill in all fields.", "error"); return; }

    setLoading(true);
    hideAlert();

    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Login failed.");
      Auth.login(data.token, data.user);
      UI.showToast(`Welcome back, ${data.user.username}! 👋`, "success");
      setTimeout(() => { window.location.href = "index.html"; }, 800);
    } catch (error) {
      showAlert(error.message, "error");
    } finally {
      setLoading(false);
    }
  });

  const setLoading = (loading) => {
    loginBtn.disabled = loading;
    loginBtnText.textContent = loading ? "Signing in..." : "Sign In";
    loginSpinner.classList.toggle("hidden", !loading);
  };
  const showAlert = (message, type) => {
    authAlert.textContent = message;
    authAlert.className = `alert alert-${type}`;
    authAlert.classList.remove("hidden");
  };
  const hideAlert = () => { authAlert.classList.add("hidden"); };
});