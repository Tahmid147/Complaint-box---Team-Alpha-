# Complaint Box

A single page for the Office of Student Affairs to record campus complaints and show their progress.

## Stack

- `index.html`: page structure and plain CSS
- `add.js`: submits complaints
- `list.js`: reads, searches, filters, and displays complaints
- `change.js`: updates complaint status
- Browser `localStorage`: stores complaints without a server or database

There is no framework, package installation, build step, or separate page. Open `index.html` in a browser to use the app. A local static server also works.

## Workflow

1. Enter a title, location, category, and details, then submit.
2. Find a report with search or the status filter.
3. Change its status from **Submitted** to **In Progress** or **Resolved**.

Data is saved under the `complaint-box-v1` localStorage key. It persists on the same browser and device. It does **not** sync between students' devices, so this stack cannot provide a shared complaint list for everyone. A shared list would require a backend or hosted data service outside the specified stack. Anyone who can open this browser can change statuses; there are no user accounts or permissions.

## Git branches

- `main`: stable branch for deployment
- `dev`: integration branch for new work
- Each teammate creates a branch from `dev`, commits their work, then opens a pull request into `dev`. Merge tested work from `dev` into `main`.

## Cloudflare deployment

In the repository owner's Cloudflare account, open **Workers & Pages → Create application**, connect the GitHub repository, and select `main` as the production branch. Set the build command to copy only the app files into the static assets directory:

```sh
mkdir -p dist && cp index.html add.js list.js change.js dist/
```

Set the deploy command to:

```sh
npx wrangler deploy --assets dist --name complaint-box-team-alpha --compatibility-date 2026-12-30
```

Use `complaint-box-team-alpha` as the Worker name in Cloudflare too. Enable its free `workers.dev` address. Cloudflare's Git integration then deploys each push to `main`. The owner must complete the Cloudflare account and GitHub authorization in the dashboard. Deployment hosts the files; it does not make localStorage data shared between visitors.
