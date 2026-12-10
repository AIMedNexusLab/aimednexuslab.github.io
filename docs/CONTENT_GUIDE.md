# Content guide

Edit JSON files under `public/data/<collection>/` (or use the ignored local/intranet manager in `admin/`). Each record lives in its own `<id>/data.json` folder; `index.json` in the collection folder lists the IDs. Several collections currently contain clearly marked sample records so you can see how the pages look with content. Replace or delete every record marked `sample: true` before treating it as real lab information. Do not publish unverified biographies, contact details, publications, projects, or awards.

## Add a team member (`people` collection)

Append an object such as:

```json
{
  "id": "unique-person-id",
  "name": "Full name",
  "memberType": "Students",
  "position": "PhD Student",
  "title": "Medical Imaging",
  "interests": ["Medical Imaging AI"],
  "bio": "Approved short biography.",
  "photo": "data/people/unique-person-id/photo.jpg",
  "website": "https://example.org",
  "linkedin": "https://www.linkedin.com/in/example",
  "scholar": "",
  "status": "current",
  "order": 1
}
```

Save it as `public/data/people/unique-person-id/data.json` and add `"unique-person-id"` to `public/data/people/index.json`. The admin tool performs both steps when you save a record.

Use `memberType: "Senior Members"` for doctors and professors, and `memberType: "Students"` for students. Set a person's title and position in their own fields. The website shows Personal Website, LinkedIn, and Google Scholar icons; each icon becomes active when its corresponding URL is provided. Set `status` to `current` or `alumni`.

## Add a publication (`publications` collection)

```json
{
  "id": "unique-paper-id",
  "title": "Verified paper title",
  "authors": ["Author One", "Author Two"],
  "venue": "Journal or conference",
  "year": 2026,
  "date": "2026-01-15",
  "type": "Journal Article",
  "doi": "",
  "paper": "https://example.org/paper",
  "pdf": "",
  "code": "",
  "dataset": "",
  "image": "data/publications/unique-paper-id/example-paper.svg",
  "bibtex": "",
  "tags": ["Clinical AI"],
  "featured": false,
  "order": 1
}
```

Use verified author and venue details. Dates use `YYYY-MM-DD`; the site orders dated records newest first.
Save each paper to `public/data/publications/<id>/data.json` and list its ID in `public/data/publications/index.json`.

## Add news (`news` collection)

```json
{
  "id": "unique-news-id",
  "title": "Short update",
  "summary": "A concise, approved description.",
  "date": "2026-01-15",
  "type": "Lab News",
  "url": "",
  "image": "data/news/unique-news-id/example-news.svg",
  "tags": []
}
```

Supported news categories include Lab News, Paper Accepted, Conference, Award, New Member, and Project Launch.
Save each news item to `public/data/news/<id>/data.json` and list its ID in `public/data/news/index.json`.

## Add a project (`projects` collection)

```json
{
  "id": "unique-project-id",
  "title": "Project name",
  "description": "Approved project description.",
  "image": "data/projects/unique-project-id/cover.jpg",
  "area": "Medical Imaging AI",
  "contributors": [],
  "status": "ongoing",
  "github": "",
  "paper": "",
  "demo": "",
  "website": "",
  "featured": false,
  "order": 1
}
```

Project status is `ongoing` or `completed`.
Save each project to `public/data/projects/<id>/data.json` and list its ID in `public/data/projects/index.json`.

## Update research directions (`research` collection)

Each item has a unique `id`, `title`, `summary`, `tags`, `featured`, `status`, and `order`. Save each direction to `public/data/research/<id>/data.json` and list its ID in `public/data/research/index.json`. Add an illustrative image in the same record folder if useful. Edit the current example or replace it with lab-approved topics. Do not treat starter topics as confirmed active funded projects.

## Add a position (`positions` collection)

Use a unique `id`, `title`, `type`, `description`, `requirements`, `application`, `date`, and `status`. `status: "open"` marks a position as open; use `closed` when applications end. Store each item at `public/data/positions/<id>/data.json` and list its ID in `public/data/positions/index.json`. An optional `image` can reference a picture in the same record folder.

## Site settings and project outputs

There is no standalone Resources page or content collection. Link project code, models, data, demos, and tutorials from the related project record.

`public/data/site/data.json` holds the official lab name, description, URL, public links, email, address, affiliation, and navigation. Empty contact values indicate that information has not been supplied; fill them only with approved details.

## Data conventions

- Every record has a stable, unique `id` in its file.
- Use ISO dates (`YYYY-MM-DD`) and plain-text summaries.
- `tags` and `authors` are arrays of strings.
- Use absolute `https://` URLs for external links and repository-relative paths for local assets.
- The site stores an ID list in each collection’s `public/data/<collection>/index.json` and one record per `public/data/<collection>/<id>/data.json` file. Store a person’s photo or project cover in the same record folder. The local manager can upload images into that folder in supported browsers.
- Keep JSON double quoted, without comments or trailing commas.
