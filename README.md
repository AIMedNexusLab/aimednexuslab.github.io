# AIMedNexusLab Website

Static website for introducing the AIMedNexusLab research community, sharing its work, and helping prospective students and collaborators find a clear way to get involved.

## Project map

```text
.
├── .github/workflows/pages.yml  # Manual GitHub Pages deployment
├── editor/                      # Local browser based content editor (not deployed)
├── docs/                        # Project and content editing guides
└── public/                      # Complete public website; GitHub Pages artifact
    ├── assets/                  # Shared CSS, JavaScript, logos, and images
    ├── components/              # Shared header and footer fragments
    ├── data/                    # Editable JSON content, grouped by collection
    └── *.html                   # Home, projects, people, publications, news, join, contact
```

The site has no build step or package dependencies. Keep files used by the live site under `public/`. The deployment workflow uploads only that directory. The local editor lives in `editor/` and shares the website's card templates and styles.

## Local preview

Serve the repository root over HTTP (for example, with VS Code Live Server) and open `/public/`. The site loads shared components and JSON with `fetch()`, so `file://` URLs do not work.

## 本地内容编辑

1. 在 VS Code 中打开整个项目，在 `shuting-dev` 分支启动 Live Server。用桌面版 Edge 打开 [内容编辑页](http://127.0.0.1:5500/editor/)。如端口不同，使用 Live Server 显示的端口。
2. 选择项目、人员、论文成果、新闻或最新岗位。点击已有条目，或点击“新增”。关键词、研究兴趣和研究目标每行填写一项。点击“放大查看”可预览完整卡片。
3. 点击“保存到本地”。首次保存时选择包含 `public` 和 `editor` 的项目根目录并授权。也可以先点击“连接项目文件夹”。编辑器只在当前页面保留连接，刷新后需要重新选择。
4. 点击“查看网站页面”或刷新 [本地网站](http://127.0.0.1:5500/public/)。检查 `public/data/` 的改动后再按发布流程上线。

项目和论文的序号控制排序。首页按序号展示最多三个推荐项目，并展示最近两条新闻。新论文会显示在 Publications 页，新岗位会显示在 Join Us 页。

上传 JPG、PNG 或 WebP 图片时会创建新文件。“从网站移除”只更新列表索引，可通过底部提示撤销最近一次移除。原始数据和图片会保留，仍可通过文件地址访问，以便其他条目继续使用共用图片。

## Content model

Each collection has an `index.json` containing record IDs. Every ID maps to a folder containing `data.json` and optional images. This keeps routine updates out of the page templates:

- `projects/` presents the group's studies, tools, and collaborations.
- `people/` introduces researchers and collaborators.
- `publications/` records selected scholarly output.
- `news/` shares recent lab activity.
- `positions/` lists current openings; only records with `status: "open"` appear as opportunities.
- `site/data.json` contains shared group identity and contact details.

Remove or replace sample records before launch. For a recruitment focused site, keep the projects and people pages current and make sure an open position includes eligibility, expectations, supervision context, and a working contact or application link.

## Publishing

Set the repository's Pages source to **GitHub Actions**. When the site is ready, run **Actions → Deploy public website → Run workflow**. The workflow deploys `public/` only.

See [Project Structure](docs/PROJECT_STRUCTURE.md), [Quick Edit](docs/QUICK_EDIT.md), [Content Guide](docs/CONTENT_GUIDE.md), and [Image Guide](docs/IMAGE_GUIDE.md) for maintenance details.
