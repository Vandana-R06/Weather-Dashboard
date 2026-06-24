document.addEventListener("DOMContentLoaded", () => {
  if (Auth.isLoggedIn()) { window.location.href = "index.html"; return; }

  const form = document.getElementById("registerForm");
  const usernameInput = document.getElementById("username");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const confirmInput = document.getElementById("confirmPassword");
  const togglePass = document.getElementById("togglePassword");
  const strengthBar = document.getElementById("strengthBar");
  const registerBtn = document.getElementById("registerBtn");
  const registerBtnText = document.getElementById("registerBtnText");
  const registerSpinner = document.getElementById("registerSpinner");
  const authAlert = document.getElementById("authAlert");

  togglePass.addEventListener("click", () => {
    const isPass = passwordInput.type === "password";
    passwordInput.type = isPass ? "text" : "password";
    togglePass.textContent = isPass ? "🙈" : "👁️";
  });

  passwordInput.addEventListener("input", () => {
    const val = passwordInput.value;
    let score = 0;
    if (val.length >= 6) score++;
    if (val.length >= 10) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    const colors = ["", "#ef4444", "#f97316", "#eab308", "#22c55e", "#16a34a"];
    const widths = ["0%", "20%", "40%", "60%", "80%", "100%"];
    strengthBar.style.width = widths[score];
    strengthBar.style.background = colors[score];
  });

  confirmInput.addEventListener("input", () => {
    const errEl = document.getElementById("confirmError");
    if (confirmInput.value && confirmInput.value !== passwordInput.value) {
      errEl.textContent = "Passwords do not match.";
    } else {
      errEl.textContent = "";
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirm = confirmInput.value;

    if (!username || !email || !password || !confirm) { showAlert("Please fill in all fields.", "error"); return; }
    if (username.length < 3) { showAlert("Username must be at least 3 characters.", "error"); return; }
    if (password.length < 6) { showAlert("Password must be at least 6 characters.", "error"); return; }
    if (password !== confirm) { showAlert("Passwords do not match.", "error"); return; }

    setLoading(true);
    hideAlert();

    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Registration failed.");
      Auth.login(data.token, data.user);
      UI.showToast(`Account created! Welcome, ${data.user.username} 🎉`, "success");
      setTimeout(() => { window.location.href = "index.html"; }, 800);
    } catch (error) {
      showAlert(error.message, "error");
    } finally {
      setLoading(false);
    }
  });

  const setLoading = (loading) => {
    registerBtn.disabled = loading;
    registerBtnText.textContent = loading ? "Creating account..." : "Create Account";
    registerSpinner.classList.toggle("hidden", !loading);
  };
  const showAlert = (message, type) => {
    authAlert.textContent = message;
    authAlert.className = `alert alert-${type}`;
    authAlert.classList.remove("hidden");
  };
  const hideAlert = () => { authAlert.classList.add("hidden"); };
});