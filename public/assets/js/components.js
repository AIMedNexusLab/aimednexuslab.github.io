export async function loadComponents() {
  await Promise.all([["site-header", "components/header.html"], ["site-footer", "components/footer.html"]].map(async ([id, path]) => {
    const slot = document.getElementById(id);
    if (!slot) return;
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error(`${path}: ${response.status}`);
      slot.innerHTML = await response.text();
    } catch (error) {
      console.error(error);
      if (id === "site-header") slot.innerHTML = '<header class="fallback-header"><a href="index.html">AIMedNexusLab</a></header>';
    }
  }));
  const page = location.pathname.split("/").pop().replace(".html", "") || "index";
  document.querySelector(`[data-nav="${page === "index" ? "home" : page === "join" ? "join" : page}"]`)?.setAttribute("aria-current", "page");
  document.querySelector("[data-year]")?.append(document.createTextNode(String(new Date().getFullYear())));
}
