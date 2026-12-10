# AIMedNexusLab Website

Static website for introducing the AIMedNexusLab research community, sharing its work, and helping prospective students and collaborators find a clear way to get involved.

## Project map

```text
.
├── .github/workflows/pages.yml  # Manual GitHub Pages deployment
├── admin/                       # Local browser based content editor (not deployed)
├── docs/                        # Project and content editing guides
└── public/                      # Complete public website; GitHub Pages artifact
    ├── assets/                  # Shared CSS, JavaScript, logos, and images
    ├── components/              # Shared header and footer fragments
    ├── data/                    # Editable JSON content, grouped by collection
    └── *.html                   # Home, projects, people, publications, news, join, contact
```

The site has no build step or package dependencies. Keep files used by the live site under `public/`; the deployment workflow uploads that directory only. The `admin/` editor is excluded from Git and is intended for localhost or a trusted internal network.

## Local preview

Serve the repository root over HTTP (for example, with VS Code Live Server) and open `/public/`. The site loads shared components and JSON with `fetch()`, so `file://` URLs do not work.

To edit content, open `/admin/` in a supported browser and authorize the repository folder. Content is stored in `public/data/` as one JSON file per record, with images alongside the record. Review the resulting files before publishing. The editor has no login and should not be exposed to the public internet.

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
