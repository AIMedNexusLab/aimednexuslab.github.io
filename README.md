# AIMedNexusLab Website

This repository keeps the public static website separate from the local content manager. GitHub Pages publishes `public/` only.

## Project layout

See [Project Structure](docs/PROJECT_STRUCTURE.md) for the directory tree and what belongs in each area.

- `public/` — English public website, its data, and deployable assets.
- `admin/` — local or intranet content manager. It is ignored by Git and is not deployed.
- `docs/` — editing, image, development, and structure guides.
- `archive/` — retired pages and sample data kept outside the public website.
- `.github/workflows/pages.yml` — manual deployment of `public/` only.

## Local preview

Serve the repository root over HTTP (for example, with VS Code Live Server) and open `/public/`. The site uses `fetch()` for shared components and JSON, so opening files with `file://` will not work correctly.

The local editor can be opened at `/admin/` after authorizing the repository folder. It writes per-record JSON and uploads images under `public/data/`. Keep the editor behind localhost or a trusted internal network; it has no login of its own.

## Publishing

Set the repository's Pages source to **GitHub Actions**, then run **Actions → Deploy public website → Run workflow** when the site is ready. Deployment is manual; only `public/` is uploaded.

For content and image replacement steps, see [Quick Edit](docs/QUICK_EDIT.md), [Content Guide](docs/CONTENT_GUIDE.md), and [Image Guide](docs/IMAGE_GUIDE.md).
