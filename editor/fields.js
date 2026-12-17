// Field keys match the JSON consumed by the public card templates.
const image = { key: "image", label: "配图", kind: "image", required: true };
const order = { key: "order", label: "序号", kind: "number", required: true };
const tags = { key: "tags", label: "关键词", kind: "list" };
const intro = { key: "summary", label: "简短介绍", kind: "paragraph", required: true };

export const collections = {
  projects: {
    label: "项目", page: "projects", name: "title",
    hint: "首页按序号展示最多 3 个推荐项目。项目页展示全部项目。",
    fields: [
      { key: "title", label: "项目名称", required: true },
      order,
      { key: "area", label: "研究领域" },
      { ...intro, key: "description" },
      tags,
      { ...image, label: "项目图片" },
      { key: "featured", label: "推荐到首页", kind: "checkbox" }
    ]
  },
  people: {
    label: "人员", page: "people", name: "name",
    hint: "没有上传头像时，网站会显示姓名的首字母。个人链接可以留空。",
    fields: [
      { key: "name", label: "姓名", required: true },
      { key: "position", label: "身份或职务", required: true },
      { key: "interests", label: "研究兴趣", kind: "list" },
      { key: "bio", label: "个人简介", kind: "paragraph" },
      { key: "photo", label: "头像", kind: "image" },
      { key: "website", label: "个人主页", kind: "url" },
      { key: "linkedin", label: "LinkedIn", kind: "url" },
      { key: "scholar", label: "Scholar", kind: "url" }
    ]
  },
  publications: {
    label: "论文成果", page: "publications", name: "title",
    hint: "每篇论文单独一行，桌面端左图右文，手机端上下排列。",
    fields: [
      { key: "title", label: "论文标题", required: true },
      order, intro, tags,
      { ...image, label: "论文图片" }
    ]
  },
  news: {
    label: "新闻", page: "news", name: "title",
    hint: "新闻按日期从新到旧排列。首页展示最新 2 条。",
    fields: [
      { key: "date", label: "日期", kind: "date", required: true },
      { key: "title", label: "新闻标题", required: true },
      { ...intro, label: "简短内容" },
      tags
    ]
  },
  positions: {
    label: "最新岗位", itemLabel: "岗位", page: "join", name: "title",
    hint: "新课题会出现在 Join Us 页的 Current opportunities 栏目。",
    fields: [
      { key: "title", label: "课题名称", required: true },
      { key: "overview", label: "项目介绍", kind: "paragraph", required: true },
      { key: "objectives", label: "研究目标", kind: "lines", required: true },
      tags
    ]
  }
};

export function newRecord(key, records) {
  const next = Math.max(0, ...records.map(item => Number(item.order) || 0)) + 1;
  switch (key) {
    case "projects":
      return { order: next, featured: records.filter(item => item.featured).length < 3 };
    case "people":
      return { order: next, status: "current", category: "Researchers", memberType: "Research Network" };
    case "publications":
      return { order: next, featured: true };
    case "positions":
      return { order: next, status: "open" };
    case "news": {
      const today = new Date();
      today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
      return { date: today.toISOString().slice(0, 10) };
    }
  }
}

export function sortRecords(records) {
  return [...records].sort((a, b) => (a.order || 0) - (b.order || 0) ||
    (b.date || "").localeCompare(a.date || ""));
}
