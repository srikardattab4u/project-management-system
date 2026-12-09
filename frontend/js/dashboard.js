const dateLabel = document.querySelector("[data-today]");
if (dateLabel) {
  dateLabel.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric"
  }).format(new Date());
}
