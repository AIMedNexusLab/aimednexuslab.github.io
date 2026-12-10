export function setCurrentPage(path = location.pathname) {
  const page = path.split("/").pop().replace(".html", "") || "index";
  const navKey = page === "index" ? "home" : page === "join" ? "join" : page === "research" ? "projects" : page;
  document.querySelectorAll("[data-nav]").forEach(link => link.removeAttribute("aria-current"));
  document.querySelector(`[data-nav="${navKey}"]`)?.setAttribute("aria-current", "page");
}

export async function loadComponents() {
  const components = [["site-header", "components/header.html"], ["site-footer", "components/footer.html"]];
  const cacheKey = path => `aimednexuslab:${path}`;
  const requests = components.map(async ([id, path]) => {
    const slot = document.getElementById(id);
    if (!slot) return;
    let cached = null;
    try {
      cached = localStorage.getItem(cacheKey(path));
      if (cached) slot.innerHTML = cached;
    } catch {}
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error(`${path}: ${response.status}`);
      const html = await response.text();
      if (html !== cached) {
        try { localStorage.setItem(cacheKey(path), html); } catch {}
        slot.innerHTML = html;
      }
    } catch (error) {
      console.error(error);
      if (id === "site-header" && !cached) slot.innerHTML = '<header class="fallback-header"><a href="index.html">AIMedNexusLab</a></header>';
    }
  });
  setCurrentPage();
  await Promise.all(requests);
  try {
    const response = await fetch("data/site/data.json");
    if (response.ok) {
      const settings = await response.json();
      if (settings.name) document.querySelectorAll(".brand-name, [data-site-name]").forEach(element => { element.textContent = settings.name; });
      if (settings.description) document.querySelectorAll("[data-site-description]").forEach(element => { element.textContent = settings.description; });
      const navKeys = ["home", "projects", "people", "publications", "news", "join", "contact"];
      if (Array.isArray(settings.navigation)) navKeys.forEach((key, index) => {
        const link = document.querySelector(`[data-nav="${key}"]`);
        if (link && settings.navigation[index]) link.textContent = settings.navigation[index];
      });
      const github = document.querySelector("[data-site-github]");
      if (github && settings.github) github.href = settings.github;
    }
  } catch (error) { console.error(error); }
  setCurrentPage();
  document.querySelector("[data-year]")?.append(document.createTextNode(String(new Date().getFullYear())));
}
