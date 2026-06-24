const UI = (() => {
  const showToast = (message, type = "info") => {
    const existing = document.querySelector(".toast");
    if (existing) existing.remove();
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.classList.add("toast-exit");
      toast.addEventListener("animationend", () => toast.remove());
    }, CONFIG.TOAST_DURATION);
  };

  const show = (id) => { const el = document.getElementById(id); if (el) el.classList.remove("hidden"); };
  const hide = (id) => { const el = document.getElementById(id); if (el) el.classList.add("hidden"); };

  const formatTime = (unixTimestamp, timezoneOffsetSeconds = 0) => {
    const date = new Date((unixTimestamp + timezoneOffsetSeconds) * 1000);
    return date.toUTCString().match(/\d{2}:\d{2}/)[0];
  };

  const formatDate = (unixTimestamp) => {
    const date = new Date(unixTimestamp * 1000);
    return date.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  };

  const formatDayShort = (unixTimestamp) => {
    const date = new Date(unixTimestamp * 1000);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) return "Today";
    return date.toLocaleDateString("en-US", { weekday: "short" });
  };

  const timeAgo = (dateString) => {
    const now = new Date();
    const past = new Date(dateString);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const windDirection = (degrees) => {
    const dirs = ["N","NE","E","SE","S","SW","W","NW"];
    return dirs[Math.round(degrees / 45) % 8];
  };

  return { showToast, show, hide, formatTime, formatDate, formatDayShort, timeAgo, windDirection };
})();