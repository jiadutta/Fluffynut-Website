# FluffyNut Website and CMS

FluffyNut is a static website served by a small Node.js service and powered by WordPress for editable content and form submissions. The WordPress CRM plugin adds admin sections for Blogs, Pets for Adoption/Fostering, Marketplace Items, and Website Enquiries.

## Run the complete project locally

Requirements: Docker Desktop with Compose.

1. Copy `.env.example` to `.env`. The sample passwords are for local development only; replace them before exposing this stack to a network.
2. From this directory, run `docker compose up --build`.
3. Open the website at [http://localhost:3000](http://localhost:3000).
4. On the first run, open [http://localhost:8080/wp-admin/install.php](http://localhost:8080/wp-admin/install.php) and finish WordPress's setup. In the local Compose stack, FluffyNut CMS loads automatically.
5. Sign in to [WordPress admin](http://localhost:8080/wp-admin/). If REST endpoints return 404, open **Settings → Permalinks** and save once.

The database and WordPress content are stored in named Docker volumes. To stop the stack, run `docker compose down`. To remove the local database and media too, run `docker compose down --volumes`.

## Manage content and enquiries

Use the WordPress dashboard sidebar:

- **Blogs**: write and publish public articles. Set the title, body, excerpt, and Featured image.
- **Pets for Adoption/Fostering**: create animal profiles with a Featured image and description. Only items marked **Available** are shown publicly; mark them **Adopted** or **Fostered** when their status changes.
- **Marketplace Items**: add a title, description, Featured image, and optional price. Mark sold out items **Sold out** to hide them from the public list.
- **Website Enquiries**: review and follow up on Contact, Volunteer, and Adoption/Fostering submissions. Open an entry to see the message and submitted contact details.

No custom SQL tables are required for the CRM. WordPress stores the content and submissions in its own database.

## Configuration

The frontend gets its public WordPress URL from `/config.js`. Set `PUBLIC_WORDPRESS_URL` in `.env` when WordPress is hosted at another URL. `CMS_INTERNAL_URL` is used by the backend health check for server-to-server access.

For an older local setup where WordPress is served by XAMPP at `http://localhost/fluffynut`, the frontend falls back to that URL if opened without the Node server. To use another WordPress URL on a static deployment, set `window.FLUFFYNUT_WORDPRESS_URL` before the page scripts run.

Health check: [http://localhost:3000/api/health](http://localhost:3000/api/health).

## Project layout

- `frontend/`: public pages, styles, and images.
- `backend/`: Node server, npm manifest, and FluffyNut WordPress plugin source.
- `deploy/mu-plugins/`: local Compose loader that makes the CRM available automatically.
- `compose.yaml` and `Dockerfile`: local stack for the site, WordPress, and MySQL.

The full WordPress core checkout, database exports, local credentials, and dependency trees are intentionally kept out of this source repository.
