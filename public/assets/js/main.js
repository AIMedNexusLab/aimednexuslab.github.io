import { loadComponents, setCurrentPage } from "./components.js";
import { renderLists } from "./renderers.js";

let navigationId = 0;
let navigationController;

function initNavigation() {
  const button = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  button?.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    nav?.classList.toggle("is-open", !expanded);
  });

  document.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin || destination.hash || (!destination.pathname.endsWith(".html") && !destination.pathname.endsWith("/")) || (destination.pathname === location.pathname && destination.search === location.search)) return;
    event.preventDefault();
    navigateTo(destination.href).catch(error => {
      if (error.name !== "AbortError") location.assign(destination.href);
    });
  });

  window.addEventListener("popstate", event => {
    navigateTo(location.href, { push: false, scrollY: event.state?.scrollY || 0 }).catch(error => {
      if (error.name !== "AbortError") location.reload();
    });
  });
}

async function navigateTo(address, { push = true, scrollY = 0 } = {}) {
  const requestId = ++navigationId;
  navigationController?.abort();
  navigationController = new AbortController();
  const destination = new URL(address, location.href);
  const response = await fetch(destination.href, { signal: navigationController.signal });
  if (!response.ok) throw new Error(`Page request failed: ${response.status}`);
  const nextDocument = new DOMParser().parseFromString(await response.text(), "text/html");
  const nextMain = nextDocument.querySelector("main#main");
  if (!nextMain) throw new Error("Page content is missing.");
  await renderLists(nextMain);
  if (requestId !== navigationId) return;

  const update = () => {
    if (requestId !== navigationId) return;
    document.querySelector("main#main")?.replaceWith(nextMain);
    document.title = nextDocument.title;
    syncMeta(nextDocument);
    setCurrentPage(destination.pathname);
    if (push) {
      history.replaceState({ ...(history.state || {}), scrollY: window.scrollY }, "");
      history.pushState({ scrollY: 0 }, "", destination.href);
    }
    window.scrollTo(0, scrollY);
    document.querySelector(".menu-toggle")?.setAttribute("aria-expanded", "false");
    document.querySelector(".primary-nav")?.classList.remove("is-open");
  };

  if (document.startViewTransition && requestId === navigationId) {
    try { document.startViewTransition(update); }
    catch { update(); }
  } else update();
}

function syncMeta(nextDocument) {
  const selectors = ['meta[name="description"]', 'meta[name="theme-color"]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:url"]'];
  for (const selector of selectors) {
    const next = nextDocument.head.querySelector(selector);
    const current = document.head.querySelector(selector);
    if (next && current) current.content = next.content;
    else if (next) document.head.append(next.cloneNode(true));
    else current?.remove();
  }
}

await loadComponents();
initNavigation();
await renderLists();
