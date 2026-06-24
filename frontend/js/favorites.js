// favorites.js — Manages favorite cities stored in localStorage

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("favoritesGrid");
  const emptyState = document.getElementById("favsEmpty");
  const clearBtn = document.getElementById("clearFavsBtn");

  const getFavorites = () => JSON.parse(localStorage.getItem("zephyr_favorites") || "[]");

  const saveFavorites = (favs) => localStorage.setItem("zephyr_favorites", JSON.stringify(favs));

  const renderFavorites = () => {
    const favs = getFavorites();
    grid.innerHTML = "";

    if (favs.length === 0) {
      UI.show("favsEmpty");
      return;
    }

    UI.hide("favsEmpty");

    favs.forEach((city, index) => {
      const card = document.createElement("div");
      card.className = "favorite-card";
      card.style.animationDelay = `${index * 0.07}s`;

      card.innerHTML = `
        <button class="favorite-remove" data-city="${city}" title="Remove">✕</button>
        <div style="font-size:2.5rem;margin-bottom:0.75rem;">🌆</div>
        <div class="favorite-city-name">${city}</div>
        <div style="font-size:0.8rem;color:var(--text-muted);margin-top:0.25rem;">Click to view weather</div>
      `;

      // Click card to search that city
      card.addEventListener("click", (e) => {
        if (e.target.classList.contains("favorite-remove")) return;
        window.location.href = `index.html?city=${encodeURIComponent(city)}`;
      });

      grid.appendChild(card);
    });

    // Remove buttons
    grid.querySelectorAll(".favorite-remove").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const city = btn.dataset.city;
        const favs = getFavorites().filter(f => f !== city);
        saveFavorites(favs);
        UI.showToast(`Removed ${city} from favorites`, "info");
        renderFavorites();
      });
    });
  };

  // Clear all
  clearBtn.addEventListener("click", () => {
    if (!confirm("Clear all favorites?")) return;
    saveFavorites([]);
    renderFavorites();
    UI.showToast("All favorites cleared.", "info");
  });

  renderFavorites();
});