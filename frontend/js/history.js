document.addEventListener("DOMContentLoaded", async () => {
  if (!Auth.isLoggedIn()) {
    UI.hide("historyLoading");
    UI.show("authRequired");
    return;
  }

  const clearAllBtn = document.getElementById("clearAllBtn");
  const historyGrid = document.getElementById("historyGrid");
  const historySubtitle = document.getElementById("historySubtitle");

  await loadHistory();

  clearAllBtn.addEventListener("click", async () => {
    if (!confirm("Clear your entire search history?")) return;
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/history`, {
        method: "DELETE",
        headers: Auth.getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to clear history.");
      historyGrid.innerHTML = "";
      UI.hide("historyGrid");
      UI.show("historyEmpty");
      UI.showToast("History cleared.", "info");
    } catch (error) {
      UI.showToast(error.message, "error");
    }
  });

  async function loadHistory() {
    UI.show("historyLoading");
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/history`, { headers: Auth.getAuthHeaders() });
      const data = await response.json();
      UI.hide("historyLoading");
      if (!response.ok) throw new Error(data.message);
      if (data.count === 0) { UI.show("historyEmpty"); return; }
      const user = Auth.getUser();
      if (historySubtitle && user) {
        historySubtitle.textContent = `${data.count} search${data.count !== 1 ? "es" : ""} · ${user.username}`;
      }
      renderHistoryCards(data.data);
    } catch (error) {
      UI.hide("historyLoading");
      UI.showToast(error.message, "error");
    }
  }

  function renderHistoryCards(entries) {
    historyGrid.innerHTML = "";
    entries.forEach((entry, index) => {
      const card = document.createElement("div");
      card.className = "history-card";
      card.style.animationDelay = `${index * 0.05}s`;
      card.dataset.id = entry._id;
      const snap = entry.weatherSnapshot || {};
      const iconUrl = snap.icon ? `https://openweathermap.org/img/wn/${snap.icon}@2x.png` : "";
      card.innerHTML = `
        <div class="history-card-header">
          <div>
            <div class="history-city">${entry.cityName}</div>
            <div class="history-country">${entry.countryCode || ""}</div>
          </div>
          <button class="history-delete" data-id="${entry._id}" title="Delete">✕</button>
        </div>
        <div class="history-weather">
          ${iconUrl ? `<img class="history-icon" src="${iconUrl}" alt="weather" loading="lazy"/>` : ""}
          <div>
            <div class="history-temp">${snap.temperature !== undefined ? snap.temperature + "°C" : "—"}</div>
            <div class="history-desc">${snap.description || "—"}</div>
          </div>
        </div>
        <div class="history-meta">
          <span>💧 ${snap.humidity ?? "—"}%</span>
          <span>💨 ${snap.windSpeed ?? "—"} m/s</span>
        </div>
        <div class="history-time">${UI.timeAgo(entry.searchedAt)}</div>
      `;
      card.addEventListener("click", (e) => {
        if (e.target.classList.contains("history-delete")) return;
        window.location.href = `index.html?city=${encodeURIComponent(entry.cityName)}`;
      });
      historyGrid.appendChild(card);
    });

    historyGrid.querySelectorAll(".history-delete").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        await deleteEntry(btn.dataset.id);
      });
    });
  }

  async function deleteEntry(id) {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/history/${id}`, {
        method: "DELETE",
        headers: Auth.getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Could not delete entry.");
      const card = historyGrid.querySelector(`[data-id="${id}"]`);
      if (card) {
        card.style.opacity = "0";
        card.style.transform = "scale(0.9)";
        card.style.transition = "all 0.2s ease";
        setTimeout(() => {
          card.remove();
          if (historyGrid.children.length === 0) UI.show("historyEmpty");
        }, 200);
      }
      UI.showToast("Entry deleted.", "info");
    } catch (error) {
      UI.showToast(error.message, "error");
    }
  }
});