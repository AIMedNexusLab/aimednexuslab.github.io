import { DATA_FILES } from "./config.js";

const cache = new Map();

export async function loadData(key) {
  if (!DATA_FILES[key]) throw new Error(`Unknown data collection: ${key}`);
  if (!cache.has(key)) {
    cache.set(key, fetch(DATA_FILES[key]).then(response => {
      if (!response.ok) throw new Error(`Could not load ${DATA_FILES[key]} (${response.status})`);
      return response.json();
    }).then(async ids => {
      if (!Array.isArray(ids) || ids.some(id => typeof id !== "string")) throw new Error(`Invalid index in ${DATA_FILES[key]}`);
      const directory = DATA_FILES[key].slice(0, DATA_FILES[key].lastIndexOf("/"));
      return Promise.all(ids.map(async id => {
        const response = await fetch(`${directory}/${encodeURIComponent(id)}/data.json`);
        if (!response.ok) throw new Error(`Could not load ${directory}/${id}/data.json (${response.status})`);
        return response.json();
      }));
    }));
  }
  return cache.get(key);
}

export function sortedItems(items) {
  return [...items].sort((a, b) => (b.date || "").localeCompare(a.date || "") || (a.order || 0) - (b.order || 0));
}
