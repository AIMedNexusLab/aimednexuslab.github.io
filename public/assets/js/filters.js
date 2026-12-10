export function filterItems(items, { query = "", fields = [], value = "" } = {}) {
  const term = query.trim().toLowerCase();
  return items.filter(item => (!value || (item.type || item.year || "") === value) && (!term || fields.some(field => String(item[field] || "").toLowerCase().includes(term))));
}
