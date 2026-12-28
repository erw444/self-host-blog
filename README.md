# self-host-blog

The blog website, run as containers from [docker-compose.yml](./docker-compose.yml). The host-level nginx reverse proxy and Authelia live in the [self-host](https://github.com/erw444/self-host) repo.

## Quick start

```bash
docker compose up --build -d              # start the blog
MINIFY=1 docker compose up --build -d     # start with minified admin UI assets
docker compose down                       # stop
docker compose down -v                    # stop and delete the database
```

Podman users can substitute `podman compose`.

## Containers

| Service | Source | Host port | Function |
|---------|--------|-----------|----------|
| `website-db` | – | – | PostgreSQL 16 database holding the blog data. |
| `backend` | [backend/](./backend) | – | Go REST API (`/hello`, `/health`, `/blog`) backed by `website-db`. It has no authentication, so it is not published on the host. |
| `frontend` | [frontend/](./frontend) | 8080 (localhost) | Go static file server for the public blog site. Forwards only `GET /blog` to `backend`. |
| `frontend-admin` | [frontend-admin/](./frontend-admin) | 8081 (localhost) | Go static file server for the blog admin UI. Talks to `backend`. |

## Exposing the site

Create the nginx sites from the `self-host` repo. The admin site **must** use `--auth`, which requires an Authelia login:

```bash
nginx/add-site.sh --tls blog.erw444.com 8080
nginx/add-site.sh --auth --tls blogadmin.erw444.com 8081
```

Never publish the backend (port 8000).

## Database

The database is stored in the `self-host_website_db_data` volume, the one used when the blog was part of `self-host`. Set `BLOG_DB_VOLUME` (environment or `.env`) to use a different volume.

## Moving from the self-host repo

On a machine still running the blog from `self-host`, remove the old containers once; the names and ports would otherwise conflict. The database volume is kept.

```bash
docker rm -f website-frontend website-frontend-admin website-backend website-db
docker compose up --build -d              # from this repo
```

