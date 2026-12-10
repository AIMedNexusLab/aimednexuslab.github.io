# Project Structure

The repository has four boundaries: the deployed website, the private/local editor, documentation, and retired material. The deployed website is the only content included in GitHub Pages.

```text
aimednexuslab.github.io/
├── public/                              # Complete deployable website
│   ├── index.html                       # Simple homepage
│   ├── research.html                    # Combined research and projects page
│   ├── people.html
│   ├── publications.html
│   ├── news.html
│   ├── join.html
│   ├── contact.html
│   ├── 404.html
│   ├── components/                      # Shared header and footer
│   ├── data/
│   │   ├── site/data.json               # Site name, description, public links
│   │   └── <collection>/
│   │       ├── index.json               # Ordered list of record IDs
│   │       └── <record-id>/
│   │           ├── data.json            # One record's content
│   │           └── <local images>       # Record-specific photos or artwork
│   ├── assets/
│   │   ├── css/                         # Global, shared, page, responsive styles
│   │   ├── js/                          # Loading, rendering, filtering, components
│   │   └── images/                      # Shared logo, favicon, homepage artwork
│   ├── robots.txt
│   └── sitemap.xml
├── admin/                               # Local/intranet editor; ignored by Git
│   ├── index.html
│   └── assets/                          # Editor-only CSS and JavaScript
├── docs/                                # Project and editing guides
├── archive/                             # Retired pages and old sample data
├── .github/workflows/pages.yml          # Manually deploys public/ only
├── .gitignore                           # Excludes admin/
└── README.md
```

## Content collections

Current collections are `research`, `projects`, `people`, `publications`, `news`, and `positions`. Research and projects remain separate data collections but appear together on `research.html`. There is no public Resources page or collection.

Each collection's `index.json` lists IDs. A record lives in its own folder at `public/data/<collection>/<id>/data.json`; its image files live beside it. Use the `image` or `photo` field to point to a repository-relative path such as `data/people/alex-chen/photo.jpg`. The `site` settings file is stored separately at `public/data/site/data.json`.

## Public and private boundaries

- Deployable HTML, CSS, JavaScript, JSON, and image files belong in `public/`.
- `admin/` writes to `public/data/`, but the editor itself is local/intranet-only, excluded by `/admin/` in `.gitignore`, and omitted from the Pages artifact.
- Do not put private information or secrets in `public/data/`; every file there is public when deployed.
- Keep retired material in `archive/`, outside the deployed tree.

## Shared assets

- Header and footer markup: `public/components/`
- Public page styles: `public/assets/css/`
- Public data loading and rendering: `public/assets/js/`
- Site-wide and home images: `public/assets/images/`
- Record-specific images: `public/data/<collection>/<id>/`

See [Image Guide](IMAGE_GUIDE.md) for the current image filenames and replacement instructions.
