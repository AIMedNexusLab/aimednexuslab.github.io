import { loadData, sortedItems } from "./data-loader.js";
import { loadSiteSettings } from "./site-settings.js";

const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const safeURL = value => /^(https?:|mailto:)/i.test(value || "") ? value : "#";
const safeImageURL = value => /^(https?:\/\/|assets\/|data\/)/i.test(value || "") ? value : "";

function renderCard(key, item) {
  const tags = (item.tags || []).map(tag => `<span class="tag">${escapeHTML(tag)}</span>`).join("");
  const sample = item.sample ? '<span class="sample-label">Sample · replace before launch</span>' : "";
  const destination = item.url || item.paper || item.github || item.website;
  const href = safeURL(destination);
  const title = escapeHTML(item.title || item.name || "Untitled");
  const summary = escapeHTML(item.summary || item.description || item.bio || "Details will be added soon.");
  const imagePath = safeImageURL(item.photo || item.image);
  const image = imagePath ? `<img class="card-image" src="${escapeHTML(imagePath)}" alt="${escapeHTML(title)}" loading="lazy">` : "";
  if (key === "positions") {
    const overview = escapeHTML(item.overview || summary);
    const objectives = (Array.isArray(item.objectives) ? item.objectives : []).map(objective => `<li>${escapeHTML(objective)}</li>`).join("");
    return `<article class="research-card position-card${image ? "" : " position-card-no-image"}">${image ? `<div class="position-card-media">${image}</div>` : ""}<div class="position-card-content"><h3>${title}</h3><section class="position-card-section"><h4>Project Overview</h4><p>${overview}</p></section>${objectives ? `<section class="position-card-section"><h4>Thesis Objectives</h4><ol>${objectives}</ol></section>` : ""}<section class="position-card-keywords"><h4>Keywords</h4><div class="tag-list">${tags}</div></section></div></article>`;
  }
  if (key === "news") return `<article class="news-item"><time>${escapeHTML(item.date || "Date pending")}</time><div>${sample}${image}<h3>${title}</h3><p>${summary}</p>${tags}</div>${item.url ? `<a class="news-arrow" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="Read ${title}">↗</a>` : ""}</article>`;
  const meta = key === "people" ? [item.position, item.category, item.status].filter(Boolean).join(" · ") : key === "publications" ? [Array.isArray(item.authors) ? item.authors.join(", ") : item.authors, item.venue, item.year].filter(Boolean).join(" · ") : key === "projects" ? [item.area, item.status].filter(Boolean).join(" · ") : "";
  const metaLine = meta ? `<p class="card-meta">${escapeHTML(meta)}</p>` : "";
  const cardArrow = (key !== "projects" && key !== "publications") || (key === "projects" && destination) ? '<span class="card-arrow" aria-hidden="true">↗</span>' : "";
  const cardLink = destination ? `<a class="card-link" href="${href}" target="_blank" rel="noopener noreferrer">Explore <span aria-hidden="true">→</span></a>` : "";
  const content = `${sample}<div class="card-topline"><span class="card-index">${escapeHTML(String(item.order || "✳").padStart(2, "0"))}</span>${cardArrow}</div><h3>${title}</h3>${metaLine}<p>${summary}</p><div class="tag-list">${tags}</div>${cardLink}`;
  if (key === "projects") return `<article class="research-card project-card">${image ? `<div class="project-card-media">${image}</div>` : ""}<div class="project-card-content">${content}</div></article>`;
  if (key === "publications") return `<article class="research-card publication-card">${image ? `<div class="publication-card-media">${image}</div>` : ""}<div class="publication-card-content">${content}</div></article>`;
  return `<article class="research-card">${image}${content}</article>`;
}

function renderPeople(items) {
  const groups = new Map();
  for (const item of items) {
    const group = item.memberType || item.category || "Members";
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(item);
  }
  return [...groups].map(([group, members]) => {
    const cards = members.length ? members.map(item => {
      const name = escapeHTML(item.name || "Member");
      const photo = safeImageURL(item.photo);
      const image = photo ? `<img class="member-photo" src="${escapeHTML(photo)}" alt="${name}" loading="lazy">` : `<div class="member-photo member-photo-placeholder" aria-hidden="true">${name.slice(0,1)}</div>`;
      const interests = (item.interests || []).map(value => escapeHTML(value)).join(" · ");
      const bio = escapeHTML(item.bio || "");
      const icons = {
        website: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.8 12 3l9 7.8v9.1a1.1 1.1 0 0 1-1.1 1.1h-5.2v-6.2H9.3V21H4.1A1.1 1.1 0 0 1 3 19.9z"/><path d="M2 11 12 2l10 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 3H3.6C3.3 3 3 3.3 3 3.7v16.6c0 .4.3.7.6.7h16.8c.3 0 .6-.3.6-.7V3.7c0-.4-.3-.7-.6-.7ZM8.3 18H5.4V9.2h2.9zM6.9 8a1.7 1.7 0 1 1 0-3.4A1.7 1.7 0 0 1 6.9 8ZM19 18h-2.9v-4.3c0-1 0-2.2-1.4-2.2s-1.6 1.1-1.6 2.1V18h-2.9V9.2H13v1.2h.1a3.2 3.2 0 0 1 2.8-1.5c3 0 3.5 2 3.5 4.5z"/></svg>',
        scholar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m1 9 11-6 11 6-11 6L1 9Zm4 3.2 7 3.8 7-3.8v5.1c-4.3 3.7-9.7 3.7-14 0v-5.1ZM22 10h1v8h-1z"/></svg>'
      };
      const linkItems = [["website", "Personal website", item.website], ["linkedin", "LinkedIn", item.linkedin], ["scholar", "Google Scholar", item.scholar]];
      const links = linkItems.map(([key,label,url]) => {
        const active = /^(https?:\/\/|mailto:)/i.test(url || "");
        const body = `${icons[key]}<span class="sr-only">${label}</span>`;
        return active ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" aria-label="${label} for ${name}" title="${label}">${body}</a>` : `<span class="member-link-disabled" aria-label="${label} not available" title="${label} not available">${body}</span>`;
      }).join("");
      const extraLinks = [["GitHub", item.github], ["ORCID", item.orcid], ["Email", item.email ? `mailto:${item.email}` : ""]].filter(([, url]) => /^(https?:\/\/|mailto:)/i.test(url || "")).map(([label, url]) => `<a class="member-text-link" href="${escapeHTML(url)}"${url.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`).join("");
      return `<article class="member-card">${image}<div class="member-info">${item.sample ? '<span class="sample-label">Sample profile</span>' : ""}<h3>${name}</h3><p class="member-position">${escapeHTML(item.position || group.slice(0,-1))}</p>${item.title ? `<p class="member-title">${escapeHTML(item.title)}</p>` : ""}${interests ? `<p class="member-interests">${interests}</p>` : ""}${bio ? `<p class="member-bio">${bio}</p>` : ""}</div><nav class="member-links" aria-label="${name} profile links">${links}${extraLinks}</nav></article>`;
    }).join("") : `<p class="member-empty">Member profiles will be added here.</p>`;
    const label = group;
    return `<section class="member-group" aria-labelledby="members-${group.toLowerCase().replaceAll(" ","-")}"><div class="member-group-heading"><h2 id="members-${group.toLowerCase().replaceAll(" ","-")}">${label}</h2></div><div class="member-grid">${cards}</div></section>`;
  }).join("");
}

export async function renderLists(root = document) {
  await renderSiteSettings(root);
  await Promise.all([...root.querySelectorAll("[data-list]")].map(async element => {
    const key = element.dataset.list;
    try {
      let items = sortedItems(await loadData(key));
      items.sort((a, b) => (a.order || 0) - (b.order || 0) || (b.date || "").localeCompare(a.date || ""));
      if (key === "people") {
        items = items.filter(item => !["alumni", "former", "inactive"].includes(String(item.status || "").toLowerCase()));
        element.innerHTML = renderPeople(items);
        return;
      }
      if (key === "publications" || (key === "projects" && element.dataset.featuredOnly === "true")) items = items.filter(item => item.featured);
      if (key === "positions") items = items.filter(item => item.status === "open" || item.sample);
      const limit = Number(element.dataset.limit || 0);
      if (limit) items = items.slice(0, limit);
      const singleFeaturedProject = key === "projects" && element.dataset.featuredOnly === "true" && items.length === 1 && Boolean(safeImageURL(items[0].photo || items[0].image));
      element.classList.toggle("is-single-featured", singleFeaturedProject);
      if (!items.length) {
        element.innerHTML = `<div class="empty-state"><span aria-hidden="true">✳</span><p>${emptyMessage(key)}</p></div>`;
        return;
      }
      element.innerHTML = items.map(item => renderCard(key, item)).join("");
    } catch (error) {
      element.innerHTML = `<p class="error-state">Content could not be loaded. Please try again later.</p>`;
      console.error(error);
    }
  }));
}

async function renderSiteSettings(root) {
  try {
    const settings = await loadSiteSettings();
    root.querySelectorAll("[data-setting]").forEach(element => {
      const key = element.dataset.setting;
      if (settings[key]) element.textContent = settings[key];
    });
    if (settings.name) root.querySelectorAll("[data-site-name]").forEach(element => { element.textContent = settings.name; });
    const githubLink = root.querySelector("[data-site-github]");
    if (githubLink && settings.github) githubLink.href = settings.github;
    root.querySelectorAll("[data-setting-image='heroImage']").forEach(image => {
      if (settings.heroImage) image.src = settings.heroImage;
    });
    if (settings.name) {
      document.title = document.title.replace("AIMedNexusLab", settings.name);
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.content = ogTitle.content.replace("AIMedNexusLab", settings.name);
    }
    root.querySelectorAll("[data-setting-text]").forEach(element => {
      const value = settings[element.dataset.settingText];
      if (value) element.textContent = value;
    });
    const emailLink = root.querySelector("[data-setting-email]");
    if (emailLink) emailLink.hidden = true;
    if (emailLink && settings.email) {
      emailLink.href = `mailto:${settings.email}`;
      const emailLabel = emailLink.querySelector("[data-email-label]");
      if (emailLabel) emailLabel.textContent = settings.email;
      else emailLink.textContent = settings.email;
      emailLink.hidden = false;
    }
    const contactDetails = root.querySelector("[data-contact-details]");
    if (contactDetails) {
      const details = [settings.affiliation, settings.address].filter(Boolean);
      contactDetails.textContent = details.length ? details.join(" · ") : "Email us for research, student, or collaboration inquiries. Visit GitHub to explore our projects and code.";
    }
    const description = settings.homeSubtitle || settings.description;
    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.content = description;
      const ogDescription = document.querySelector('meta[property="og:description"]');
      if (ogDescription) ogDescription.content = description;
    }
  } catch (error) {
    console.error(error);
  }
}

function emptyMessage(key) {
  return ({
    people: "Team profiles will be shared here.",
    publications: "Selected publications will appear here.",
    projects: "Featured projects are being prepared.",
    news: "No lab news has been published yet.",
    positions: "There are no open positions at this time."
  })[key] || "Content will be added here soon.";
}

export { escapeHTML, renderCard, renderPeople };
