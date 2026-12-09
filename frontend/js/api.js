(() => {
  const API_BASE_URL = "http://localhost:8080/api";

  async function getHealth() {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: "GET",
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error(`Health check returned HTTP ${response.status}`);
    }

    return response.json();
  }

  window.PMSApi = Object.freeze({ API_BASE_URL, getHealth });
})();
