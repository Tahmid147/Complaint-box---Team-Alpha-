# Complaint Box

A single-page complaint tracker for the Office of Student Affairs. Students can report a room issue and follow its status in the same browser.

## Stack and files

- `index.html` — responsive page, form, complaint list, edit dialog, and plain CSS
- `add.js` — validates and saves new complaints
- `list.js` — stores, searches, filters, and renders complaints
- `change.js` — edits descriptions, confirms deletions, and advances status
- Browser `localStorage` — persists complaints under the `complaint-box-v1` key

There is no framework, backend, database, dependency install, or build step for local use.

## Run locally

Open `index.html` in a modern browser. If your browser limits storage for local files, serve the repository directory with a static server, for example:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. The app reads no environment variables. `.env.example` documents this; a local `.env` placeholder is optional and ignored by Git. The browser does not load either file.

## Use the app

1. Enter a room number, choose **Electrical**, **Equipment**, or **Furniture**, describe the problem, and submit.
2. Search by room number or filter by **New**, **Working**, or **Solved**.
3. Use **Start work** and **Mark solved** to advance one step at a time. A solved complaint cannot advance or revert through the interface.
4. Use **Edit** to update the room number, category, and description, or **Delete** to remove a complaint after confirmation.

Each saved complaint has an `id`, `roomNumber`, `location`, `title`, `category`, `description`, `status`, and `createdAt`. The current form sets the title to `Room <number>` and the location to the entered room number. Older `Submitted`, `In Progress`, and `Resolved` entries are mapped to the current status names when the page loads.

The data stays in the browser and device where it was entered. It does **not** sync across different students' devices. A shared complaint list needs a backend or hosted data service outside this project's specified stack. There are no user accounts or permissions, so anyone with access to this browser can change its saved complaints.

## Git workflow

- `main` is the deployment branch.
- `dev` is the integration branch.
- Each teammate works on a feature branch from `dev`, then opens a pull request into `dev`. Merge reviewed work from `dev` into `main`.

## Cloudflare Worker deployment

In the repository owner's Cloudflare account, open **Workers & Pages → Create application**, connect this GitHub repository, and select `main` as the production branch. Use this build command to stage only the four app files as public assets:

```sh
mkdir -p dist && cp index.html add.js list.js change.js dist/
```

Set the deploy command to:

```sh
npx wrangler deploy --assets dist --name complaint-box-team-alpha --compatibility-date 2026-12-30
```

Use `complaint-box-team-alpha` as the Worker name and enable its free `workers.dev` address. Once the repository owner authorizes the Git connection in Cloudflare, pushes to `main` trigger deployment. Hosting the page does not synchronize localStorage between visitors.
