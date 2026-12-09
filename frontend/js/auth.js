document.querySelectorAll("[data-auth-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const notice = form.querySelector("[data-auth-message]");
    notice.textContent = "Authentication will be available in a later development phase.";
    notice.hidden = false;
  });
});
