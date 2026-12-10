# Development Guide

## Architecture

The public website is a static HTML/CSS/JavaScript site in `public/`. It has no build step, package manager, framework, or server-side code. The manual GitHub Pages workflow uploads only this directory.

The local/intranet editor lives separately in `admin/`, which is ignored by Git. After the user authorizes the repository folder, it can read and update `public/data/` records and save uploaded images beside each record. It is not part of the public site and has no built-in login.

See [Project Structure](PROJECT_STRUCTURE.md) for the full tree and the public/private boundary.

## Public site files

- `public/*.html` — page structure and page-specific copy.
- `public/components/` — shared header and footer fragments.
- `public/data/<collection>/index.json` — ordered record IDs.
- `public/data/<collection>/<id>/data.json` — individual content records.
- `public/data/<collection>/<id>/` — local images associated with that record.
- `public/assets/css/` — global tokens/base styles, shared components, page layouts, responsive rules.
- `public/assets/js/main.js` — entry point; related modules load components/data and render lists.
- `public/assets/images/` — shared logo, favicon, and homepage artwork.

## Editing conventions

- Keep the public site in English.
- Use shared header/footer fragments rather than duplicating navigation markup on pages.
- Keep content in JSON and presentation in renderers/CSS.
- Keep record IDs stable and use lowercase letters, numbers, hyphens, or underscores.
- Store each image beside its record and use a relative path in the record's `photo` or `image` field. Shared brand assets and homepage art belong in `public/assets/images/`.
- Keep external links on approved `https://` or `mailto:` schemes and escape displayed record content.
- The website uses light theme only.

## Add a page

Create the HTML page under `public/` with a title, description, skip link, shared component mount points, semantic `<main>`, stylesheet, and JavaScript entry point. Add it to `public/components/header.html` and `public/sitemap.xml` if it should be publicly discoverable.

## Preview and publish

Serve the repository root over HTTP and open `/public/`; the site uses `fetch()` for shared components and JSON and does not work correctly from `file://`. Preview the private editor at `/admin/` only in a local or trusted internal environment.

When ready to publish, run the manual **Deploy public website** GitHub Actions workflow. Confirm Pages is configured to use GitHub Actions. The workflow uploads `public/` only.
