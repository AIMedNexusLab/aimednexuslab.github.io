import { collections, newRecord, sortRecords } from "./fields.js";
import { connect, connected, imageTypes, readCollection, saveRecord, removeRecord, restoreRecord } from "./storage.js";
import { escapeHTML, renderCard, renderPeople } from "../public/assets/js/renderers.js";

const $ = selector => document.querySelector(selector);
const form = $("#form");
const canWrite = window.isSecureContext && typeof window.showDirectoryPicker === "function";
let key = "projects";
let records = [];
let original = null;
let draft = null;
let upload = null;
let uploadURL = "";
let dirty = false;
let busy = false;
let removed = null;

function alertUser(message = "") {
  const box = $("#error");
  box.textContent = message;
  box.hidden = !message;
  if (message) box.scrollIntoView({ block: "nearest" });
}

function discardAllowed() {
  return !dirty || confirm("当前内容尚未保存。确定放弃本次修改吗？");
}

function setDirty(value) {
  dirty = value;
  $("#status").textContent = value ? "尚未保存" : "";
  $("#feedback").textContent = "";
  $("#reset").disabled = !value && Boolean(original);
  $("#save").disabled = !canWrite || (!value && Boolean(original));
}

function pictureURL(path) {
  return /^(?:data|assets)\/(?!.*\.\.)/.test(path || "") ? "../public/" + path : "";
}

function renderRecords() {
  const query = $("#query").value.trim().toLowerCase();
  const collection = collections[key];
  const rows = sortRecords(records).filter(record =>
    [record[collection.name], record.area, record.position, record.date, ...(record.tags || record.interests || [])]
      .join(" ").toLowerCase().includes(query));
  $("#count").textContent = records.length + " 条";
  $("#records").innerHTML = rows.map(record => {
    const name = record[collection.name] || "未命名";
    const thumb = pictureURL(record.photo || record.image);
    const icon = thumb ? `<img src="${escapeHTML(thumb)}" alt="" loading="lazy">` :
      `<span class="initial" aria-hidden="true">${escapeHTML(key === "people" ? name[0] : record.date?.slice(-2) || record.order)}</span>`;
    const info = {
      projects: [String(record.order).padStart(2, "0"), record.area, record.featured && "推荐"],
      people: [record.position],
      publications: [String(record.order).padStart(2, "0"), record.tags?.[0]],
      news: [record.date],
      positions: [record.tags?.[0]]
    }[key].filter(Boolean).join(" · ");
    return `<button type="button" class="entry" data-id="${escapeHTML(record.id)}" aria-current="${record.id === original?.id}">
      ${icon}<span><strong>${escapeHTML(name)}</strong><small>${escapeHTML(info)}</small></span></button>`;
  }).join("") || `<p>${query ? "没有匹配的内容" : "暂无内容"}</p>`;
}

function renderField(field) {
  const { key: name, kind, label, required } = field;
  const value = draft[name] ?? "";
  const id = "input-" + name;
  const attrs = `id="${id}" name="${name}"${required ? " required" : ""}`;
  const caption = `<label for="${id}">${label}${required ? ' <span class="required">*</span>' : ""}</label>`;
  if (kind === "checkbox") {
    return `<label class="toggle"><input type="checkbox" ${attrs}${value ? " checked" : ""}>${label}</label>`;
  }
  if (kind === "image") {
    return `<div class="field"><div class="caption">${caption}</div>
      <div class="image-input">
        <img id="thumb" alt="" hidden>
        <div><input id="${id}" name="${name}" type="file" accept="${Object.keys(imageTypes).join(",")}">
          <small>JPG、PNG 或 WebP</small></div>
        <button type="button" class="subtle" id="clear-image" hidden>移除头像</button>
      </div></div>`;
  }
  let control;
  let guide = "";
  if (["paragraph", "lines", "list"].includes(kind)) {
    const content = Array.isArray(value) ? value.join("\n") : value;
    const rows = kind === "paragraph" ? (name === "overview" ? 7 : 4) : kind === "lines" ? 5 : 2;
    if (kind === "lines") guide = "每行一个目标，自动编号";
    if (kind === "list") guide = "每行一项";
    control = `<textarea ${attrs} rows="${rows}">${escapeHTML(content)}</textarea>`;
  } else {
    const extra = kind === "number" ? ' min="1" step="1"' : kind === "url" ? ' placeholder="https://…"' : "";
    control = `<input type="${kind || "text"}" ${attrs} value="${escapeHTML(value)}"${extra}>`;
  }
  return `<div class="field field-${name}"><div class="caption">${caption}<small>${guide}</small></div>${control}</div>`;
}

// Use the public card templates. Resolve the image before inserting the fragment
// so relative URLs never make a request inside /editor/.
function preview(target = $("#preview")) {
  const item = { ...draft };
  const photo = key === "people" ? "photo" : "image";
  if (upload) item[photo] = "assets/images/favicon.svg";
  const template = document.createElement("template");
  template.innerHTML = key === "people" ? renderPeople([item]) : renderCard(key, item);
  const card = template.content.querySelector("article");
  const src = uploadURL || pictureURL(item[photo]);
  const image = card.querySelector("img");
  if (image && src) image.src = src;
  else image?.remove();
  target.className = "card-view " + (key === "positions" ? "card-grid" :
    ["news", "publications"].includes(key) ? "news-list" : "");
  target.dataset.list = key;
  target.replaceChildren(card);
}

function clearUpload() {
  if (uploadURL) URL.revokeObjectURL(uploadURL);
  uploadURL = "";
  upload = null;
}

function showImage() {
  const thumb = $("#thumb");
  if (!thumb) return;
  const src = uploadURL || pictureURL(draft.photo || draft.image);
  thumb.hidden = !src;
  if (src) thumb.src = src;
  else thumb.removeAttribute("src");
  $("#clear-image").hidden = !upload && !(key === "people" && draft.photo);
  $("#clear-image").textContent = upload ? "取消换图" : "移除头像";
}

function edit(record, creating = false) {
  clearUpload();
  alertUser();
  original = record || null;
  draft = record ? { ...record } : creating ? newRecord(key, records) : null;
  $("#detail").hidden = !draft;
  $("#empty").hidden = Boolean(draft);
  setDirty(false);
  renderRecords();
  if (!draft) return;
  const collection = collections[key];
  $("#mode").textContent = (creating ? "新增" : "编辑") + (collection.itemLabel || collection.label);
  $("#hint").textContent = collection.hint;
  $("#remove").hidden = creating;
  $("#remove").disabled = !canWrite;
  $("#save").textContent = creating ? "新增并保存" : "保存到本地";
  $("#reset").textContent = creating ? "取消新增" : "取消更改";
  $("#fields").innerHTML = collection.fields.map(renderField).join("");
  showImage();
  preview();
}

function selectCollection(next, items) {
  key = next;
  records = items;
  const group = collections[key];
  for (const tab of $("#categories").children) {
    tab.setAttribute("aria-current", tab.dataset.key === key ? "page" : "false");
  }
  $("#heading").textContent = group.label;
  $("#query").value = "";
  $("#page-link").href = "../public/" + group.page + ".html";
  $("#create").textContent = "＋ 新增" + (group.itemLabel || group.label);
  $("#create").disabled = false;
  $("#workspace").hidden = false;
  edit(sortRecords(items)[0]);
  $("#records").scrollTop = 0;
}

async function run(action) {
  if (busy) return;
  busy = true;
  alertUser();
  $("#workspace").inert = true;
  $("#categories").inert = true;
  $("#create").disabled = $("#connect").disabled = $("#undo").disabled = true;
  try {
    await action();
  } catch (error) {
    if (error.name !== "AbortError") alertUser(error.message || "操作未完成，请重新读取后再试。");
  } finally {
    busy = false;
    $("#workspace").inert = false;
    $("#categories").inert = false;
    $("#connect").disabled = !canWrite;
    $("#create").disabled = $("#workspace").hidden;
    $("#undo").disabled = false;
  }
}

async function ensureFolder(reselect = false) {
  if (connected() && !reselect) return;
  const name = await connect();
  $("#connect span").textContent = name;
  $("#connect").title = "重新选择项目文件夹";
  $("#destination").textContent = "已连接本地项目";
}

function updateField(input) {
  const field = collections[key].fields.find(item => item.key === input.name);
  if (!field || field.kind === "image") return;
  const value = input.value.trim();
  input.setCustomValidity("");
  switch (field.kind) {
    case "lines":
    case "list":
      draft[field.key] = value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
      break;
    case "number":
      draft[field.key] = input.valueAsNumber || "";
      break;
    case "checkbox":
      draft[field.key] = input.checked;
      break;
    default:
      draft[field.key] = value;
  }
  setDirty(true);
  preview();
}

function validate() {
  for (const field of collections[key].fields) {
    const value = draft[field.key];
    const input = form.elements.namedItem(field.key);
    let message = "";
    if (field.required && !value && !(field.kind === "image" && upload)) {
      message = "请填写" + field.label;
      if (field.kind === "image") message = "请选择" + field.label;
    }
    if (field.required && Array.isArray(value) && !value.length) message = "请至少填写一项";
    if (field.kind === "url" && value && !/^https?:\/\//i.test(value)) message = "链接需以 https:// 或 http:// 开头";
    if (field.key === "order" && records.some(item => item.id !== original?.id && item.order === value)) {
      message = "该序号已被使用，请换一个序号";
    }
    input.setCustomValidity(message);
  }
  return form.reportValidity();
}

function forgetFilter() {
  $("#query").value = "";
  $("#records").scrollTop = 0;
}

async function save() {
  await ensureFolder();
  const record = await saveRecord(key, original, draft, upload);
  if (original) records = records.map(item => item.id === record.id ? record : item);
  else records.push(record);
  forgetFilter();
  edit(record);
  $("#status").textContent = "已保存";
  $("#feedback").textContent = "已更新本地内容。点击“查看网站页面”查看效果。";
  $("#records [aria-current=true]")?.scrollIntoView({ block: "nearest" });
}

async function remove() {
  if (!original) return;
  const name = original[collections[key].name];
  const note = dirty ? "\n本次未保存的修改会丢失。" : "";
  if (!confirm(`确定从网站列表移除“${name}”吗？${note}\n原始文件和图片会保留，仍可通过原地址访问。`)) return;
  await ensureFolder();
  const index = await removeRecord(key, original);
  removed = { key, original, index };
  records = records.filter(item => item.id !== original.id);
  $("#removed-name").textContent = "已移除 “" + name + "”";
  $("#undo-bar").hidden = false;
  forgetFilter();
  edit(sortRecords(records)[0]);
}

async function undo() {
  if (!removed || !discardAllowed()) return;
  const previous = removed;
  await restoreRecord(previous.key, previous.original, previous.index);
  removed = null;
  $("#undo-bar").hidden = true;
  const items = await readCollection(previous.key);
  selectCollection(previous.key, items);
  edit(items.find(item => item.id === previous.original.id));
  $("#status").textContent = "已恢复";
}

function openCategory(next) {
  if (discardAllowed()) run(async () => selectCollection(next, await readCollection(next)));
}

$("#categories").innerHTML = Object.entries(collections).map(([id, group]) =>
  `<button type="button" data-key="${id}">${group.label}</button>`).join("");
$("#categories").addEventListener("click", event => {
  const tab = event.target.closest("[data-key]");
  if (tab && (tab.dataset.key !== key || $("#workspace").hidden)) openCategory(tab.dataset.key);
});

$("#connect").addEventListener("click", () => {
  const changingFolder = connected();
  if (changingFolder && !discardAllowed()) return;
  run(async () => {
    await ensureFolder(true);
    // Connecting after filling in the form should keep the current draft.
    if (!changingFolder && !$("#workspace").hidden) return;
    removed = null;
    $("#undo-bar").hidden = true;
    $("#workspace").hidden = true;
    selectCollection(key, await readCollection(key));
  });
});
$("#reload").addEventListener("click", () => openCategory(key));
$("#query").addEventListener("input", renderRecords);
$("#records").addEventListener("click", event => {
  const entry = event.target.closest("[data-id]");
  if (!entry || entry.dataset.id === original?.id || !discardAllowed()) return;
  edit(records.find(item => item.id === entry.dataset.id));
  if (matchMedia("(max-width: 740px)").matches) form.scrollIntoView({ block: "start" });
});
$("#create").addEventListener("click", () => {
  if (!discardAllowed()) return;
  forgetFilter();
  edit(null, true);
  form.elements.namedItem(collections[key].name).focus();
});
$("#reset").addEventListener("click", () => {
  if (discardAllowed()) edit(original || sortRecords(records)[0]);
});
form.addEventListener("input", event => updateField(event.target));
form.addEventListener("change", event => {
  const input = event.target;
  if (input.type !== "file") return;
  const file = input.files[0];
  if (!file) return;
  input.setCustomValidity("");
  if (!Object.hasOwn(imageTypes, file.type) || !file.size) {
    input.value = "";
    alertUser("请选择有效的 JPG、PNG 或 WebP 图片。");
    return;
  }
  alertUser();
  clearUpload();
  upload = file;
  uploadURL = URL.createObjectURL(file);
  showImage();
  preview();
  setDirty(true);
});
form.addEventListener("click", event => {
  if (event.target.id !== "clear-image") return;
  if (!upload) draft.photo = "";
  clearUpload();
  form.querySelector('input[type="file"]').value = "";
  showImage();
  preview();
  setDirty(true);
});
form.addEventListener("submit", event => {
  event.preventDefault();
  if (canWrite && draft && validate()) run(save);
});
$("#remove").addEventListener("click", () => run(remove));
$("#undo").addEventListener("click", () => run(undo));
$("#dismiss").addEventListener("click", () => {
  removed = null;
  $("#undo-bar").hidden = true;
});
$("#expand").addEventListener("click", () => {
  preview($("#large-preview"));
  $("#viewer").showModal();
});
$("#close").addEventListener("click", () => $("#viewer").close());
window.addEventListener("beforeunload", event => {
  if (dirty || busy) {
    event.preventDefault();
    event.returnValue = true;
  }
});

if (!canWrite) {
  $("#notice").hidden = false;
  $("#notice").textContent = "当前浏览器可预览，保存需要用桌面版 Edge 从本机地址打开编辑页。";
  $("#destination").textContent = "仅预览";
}
openCategory(key);
