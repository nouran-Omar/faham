# Database and split hosting

## Local containers

Run from the repository root

```powershell
docker compose -f infra/docker-compose.yml up --build
```

Open `http://localhost:8080`. The default database is SQLite in a named volume. This Compose file does not provision PostgreSQL.

## PostgreSQL

1. Choose a managed PostgreSQL instance that supports the `vector` extension.
2. Create the application database using the hosting provider.
3. Run `infra/db/001_init.sql` in the target database. The host must allow the vector extension.
4. Set `DATABASE_URL` to the provider's connection URL in the backend environment.
5. Start the API and upload a sample lecture. Verify the resulting pages and retrieval through `/docs`.

The initial SQL creates the schema and a 768-dimensional vector column. Future schema changes need a new migration. The API creates missing tables at startup and does not upgrade existing columns.

## Netlify and the API

1. Connect the repository to Netlify. The root `netlify.toml` selects `frontend` as the build base.
2. The build command is `npm run build && node scripts/netlify-redirects.mjs` and the publish directory is `dist`.
3. Deploy `backend/Dockerfile` on a container host or VM with the database connection configured.
4. Set `VITE_API_BASE_URL` to the deployed API origin for the Netlify build. The generated rewrite forwards `/api/*` to that origin.
5. Optionally set `VITE_SITE_URL` to the public frontend origin for canonical links.
6. Redeploy and open a deep link such as `/upload`. Check that the sample upload and API requests complete.

The static frontend alone cannot run FastAPI, PostgreSQL or model inference. A Netlify site and a backend host need to be created in the respective accounts. Without `VITE_API_BASE_URL`, the generated API route returns an unavailable response.

Reference [Netlify Vite setup](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/) and [Netlify rewrites](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/).
