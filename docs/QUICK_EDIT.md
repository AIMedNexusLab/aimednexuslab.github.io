# Quick editing guide

This site is meant to be edited directly. You do not need a build command or a JavaScript framework.

For a directory overview, see [Project Structure](PROJECT_STRUCTURE.md). The site is English-only; the local `admin/` editor is separate from public pages and excluded from Git.

## Change the look

Open `public/assets/css/style.css`.

- Change the colors near the top under `Design tokens`.
- Change `--content-width` to make the page narrower or wider.
- Change the reusable rules below to adjust headings, sections, cards, buttons, and spacing.
- Mobile layout is in `public/assets/css/responsive.css`.
- Header and footer styles are in `public/assets/css/components.css`.

## Change text and sections

- Homepage text and section order: `public/index.html`.
- Other page heading and intro text: the matching file in `public/`, such as `public/research.html`.
- Shared navigation: `public/components/header.html`.
- Shared footer: `public/components/footer.html`.
- Homepage hero image: `public/assets/images/home/medical-ai-research-hero.png`.
- Header/footer logos and favicon: `public/assets/images/logo.svg`, `logo-footer.svg`, and `favicon.svg`.
- To remove a section, delete its complete `<section>...</section>` block. To add one, copy a section block and change its heading and content.

## Add or replace data

Each record has its own directory and `data.json`, for example `public/data/people/alex-researcher/data.json`. Related images sit in that same record directory. The collection’s `index.json` lists record IDs. Keep IDs unique and use only letters, numbers, hyphens, and underscores. See `CONTENT_GUIDE.md` for examples.

For a person profile, set `memberType` to `Senior Members` or `Students`. Add `website`, `linkedin`, or `scholar` URLs to activate the matching profile icons on the card.

Alternatively, use the separate `admin/` project for a form-based manager. It is ignored by Git and is not included in the public site deployment. Start Live Server from the repository root and open `/admin/`. Select **Authorize project folder** and choose the repository root. Each added or edited item writes to `public/data/<collection>/<id>/data.json`; the tool updates the collection `index.json`. Deleting a record removes its folder and files. **Download JSON** and **Export all data** are available for backups too.

The admin project runs locally or on a trusted intranet server. It has no built-in login, so restrict the internal server itself if other users should not access it. The public Pages workflow uploads `public/` only.

### Uploading images

In a Chromium-based browser on `localhost` or a secure intranet connection, click **Authorize project folder** and select the repository root. In a People or Projects item form, choose a local image file. The manager copies it into that record’s folder, such as `public/data/people/alex-researcher/photo.jpg`, fills in the relative path, and shows a preview. Save the item to write its JSON. If the browser does not support local folder access, copy the image manually into the matching record folder and enter its relative path. Images over 10 MB must be resized first. Deleting a record deletes its record directory, including images stored there.

## Preview

Open `public/index.html` with VS Code Live Server. A local HTTP server is needed so the browser can load shared components and JSON files. To open the manager, serve the repository root and visit `/admin/`.
