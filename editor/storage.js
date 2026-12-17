import { DATA_FILES } from "../public/assets/js/config.js";

// File access lasts only for this editor tab. Preview needs no permission.
let publicFolder = null;
const conflict = "内容已在其他地方更改。请先复制未保存的内容，再重新读取。";
export const imageTypes = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function indexPath(key) {
  if (!Object.hasOwn(DATA_FILES, key)) throw new Error("无法识别内容分类。");
  return DATA_FILES[key];
}

function validId(id) {
  return typeof id === "string" && /^[a-z0-9][a-z0-9_-]*$/i.test(id);
}

function recordFolder(key, id) {
  if (!validId(id)) throw new Error("内容编号无效。");
  return indexPath(key).replace(/index\.json$/, id);
}

async function directory(root, path) {
  for (const part of path.split("/")) root = await root.getDirectoryHandle(part);
  return root;
}

async function readJSON(root, path) {
  try {
    if (!root) {
      const response = await fetch(`../public/${path}`, { cache: "no-store" });
      if (!response.ok) throw new Error();
      return await response.json();
    }
    const folder = await directory(root, path.slice(0, path.lastIndexOf("/")));
    const handle = await folder.getFileHandle(path.split("/").pop());
    const file = await handle.getFile();
    return JSON.parse((await file.text()).replace(/^\uFEFF/, ""));
  } catch {
    throw new Error(`无法读取 public/${path}，请检查文件、JSON 格式和读取权限。`);
  }
}

async function readIndex(root, key) {
  const ids = await readJSON(root, indexPath(key));
  if (!Array.isArray(ids) || !ids.every(validId) || new Set(ids.map(id => id.toLowerCase())).size !== ids.length) {
    throw new Error(`${indexPath(key)} 的编号不合法或重复。`);
  }
  return ids;
}

export async function readCollection(key) {
  const root = publicFolder;
  const ids = await readIndex(root, key);
  return Promise.all(ids.map(async id => {
    const path = `${recordFolder(key, id)}/data.json`;
    const item = await readJSON(root, path);
    if (item?.id !== id) throw new Error(`${path} 的编号与文件夹不一致。`);
    return item;
  }));
}

export function connected() {
  return publicFolder !== null;
}

export async function connect() {
  if (!window.showDirectoryPicker) throw new Error("请用 Microsoft Edge 打开本地预览地址，再连接文件夹。");
  let project;
  try {
    project = await window.showDirectoryPicker({ mode: "readwrite" });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("无法连接项目文件夹。请允许浏览器读写本地文件。");
  }
  try {
    const root = await project.getDirectoryHandle("public");
    const paths = ["data/site/data.json", ...Object.values(DATA_FILES)];
    await Promise.all(paths.map(async path => {
      const [disk, preview] = await Promise.all([readJSON(root, path), readJSON(null, path)]);
      if (JSON.stringify(disk) !== JSON.stringify(preview)) throw new Error();
    }));
    publicFolder = root;
    return project.name;
  } catch {
    throw new Error("未找到与当前预览匹配的站点配置和索引。请选择包含 public 的项目根目录。");
  }
}

async function write(folder, name, data, create = false) {
  const handle = await folder.getFileHandle(name, { create });
  if (create && (await handle.getFile()).size) throw new Error("文件名冲突，请重试。");
  const stream = await handle.createWritable();
  try {
    await stream.write(data instanceof Blob ? data : JSON.stringify(data, null, 2) + "\n");
    await stream.close();
  } catch (error) {
    await stream.abort().catch(() => {});
    throw error;
  }
}

// Serialize writes from editor tabs and check disk again before replacing JSON.
async function edit(key, operation) {
  const root = publicFolder;
  if (!root) throw new Error("请先连接项目文件夹。");
  const path = indexPath(key);
  const run = async () => {
    const ids = await readIndex(root, key);
    const folder = await directory(root, path.slice(0, path.lastIndexOf("/")));
    const checkRecord = async original => {
      const current = await readJSON(root, `${recordFolder(key, original.id)}/data.json`);
      if (JSON.stringify(current) !== JSON.stringify(original)) throw new Error(conflict);
    };
    const saveIndex = async next => {
      if (JSON.stringify(await readIndex(root, key)) !== JSON.stringify(ids)) throw new Error(conflict);
      await write(folder, "index.json", next);
    };
    return operation({ ids, folder, checkRecord, saveIndex });
  };
  try {
    const locks = window.navigator?.locks;
    return await (locks ? locks.request(path, run) : run());
  } catch (error) {
    if (error instanceof DOMException) throw new Error("本地写入失败，请检查文件权限并重新连接项目。");
    throw error;
  }
}

export async function saveRecord(key, original, draft, file) {
  return edit(key, async ({ ids, folder, checkRecord, saveIndex }) => {
    if (original && !ids.includes(original.id)) throw new Error(conflict);
    if (file && !Object.hasOwn(imageTypes, file.type)) throw new Error("请使用 JPG、PNG 或 WebP 图片。");
    const id = original ? original.id : `${key}-${crypto.randomUUID()}`;
    if (!original && ids.includes(id)) throw new Error("编号冲突，请重试。");
    const record = { ...original, ...draft, id };
    const target = await folder.getDirectoryHandle(id, { create: !original });
    if (file) {
      if (original) await checkRecord(original);
      const name = `${crypto.randomUUID()}.${imageTypes[file.type]}`;
      await write(target, name, file, true);
      record[key === "people" ? "photo" : "image"] = `${recordFolder(key, id)}/${name}`;
    }
    if (original) await checkRecord(original);
    await write(target, "data.json", record, !original);
    if (!original) await saveIndex([...ids, id]);
    return record;
  });
}

// Unlisting leaves data and shared images intact, including images used by publications.
export async function removeRecord(key, original) {
  return edit(key, async ({ ids, checkRecord, saveIndex }) => {
    const index = ids.indexOf(original.id);
    if (index < 0) throw new Error(conflict);
    await checkRecord(original);
    await saveIndex(ids.filter(id => id !== original.id));
    return index;
  });
}

export async function restoreRecord(key, original, index) {
  return edit(key, async ({ ids, checkRecord, saveIndex }) => {
    if (ids.includes(original.id)) return;
    await checkRecord(original);
    const next = [...ids];
    next.splice(index, 0, original.id);
    await saveIndex(next);
  });
}
