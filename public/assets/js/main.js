import { loadComponents } from "./components.js";
import { renderLists } from "./renderers.js";

function initNavigation() {
  const button = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  button?.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    nav?.classList.toggle("is-open", !expanded);
  });
}

await loadComponents();
initNavigation();
await renderLists();
