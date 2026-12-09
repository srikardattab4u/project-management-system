(() => {
  const year = document.querySelector("[data-current-year]");
  if (year) year.textContent = new Date().getFullYear();

  const indicator = document.querySelector("#backend-indicator");
  const status = document.querySelector("#backend-status");
  const message = document.querySelector("#backend-message");
  if (!indicator || !status || !message) return;

  window.PMSApi.getHealth()
    .then((health) => {
      indicator.className = "status-indicator is-connected";
      status.textContent = "Connected";
      message.textContent = health.message || "Backend is responding.";
    })
    .catch(() => {
      indicator.className = "status-indicator is-disconnected";
      status.textContent = "Disconnected";
      message.textContent = "The backend is unavailable. Start the API and refresh to try again.";
    });
})();
