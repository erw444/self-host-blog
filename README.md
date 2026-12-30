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
| `frontend` | [frontend/](./frontend) | 8080 (localhost) | Public blog site (React), served by a Go static file server that forwards only `GET /blog` to `backend`. |
| `frontend-admin` | [frontend-admin/](./frontend-admin) | 8081 (localhost) | Blog admin UI (React), served by a Go static file server. Talks to `backend`. |

## Developing the UIs

Both UIs are React apps built with [Vite](https://vite.dev) (Node.js 22.22 or newer). The container images build them, so Node is only needed for development:

```bash
cd frontend-admin                         # or frontend
npm install
npm run dev                               # http://localhost:5173, reloads on save
```

The dev servers send `/blog` to the running container of the same UI (port 8080 or 8081), so **edits and deletes in the admin UI change the real data**. Set `BACKEND_URL` to use another backend.

## Exposing the site

Create the nginx sites from the `self-host` repo. The admin site **must** use `--auth`, which requires an Authelia login:

```bash
nginx/add-site.sh --tls blog.erw444.com 8080
nginx/add-site.sh --auth --tls blogadmin.erw444.com 8081
```

Never publish the backend (port 8000).

Once the Authelia session expires, nginx redirects API calls to the login page. The admin UI then asks you to log in again in a new tab, so the draft is not lost. The session timeouts are set under `session.cookies` in the `self-host` repo's `authelia/authelia/configuration.yml`.

## Database

The database is stored in the `self-host_website_db_data` volume, the one used when the blog was part of `self-host`. Set `BLOG_DB_VOLUME` (environment or `.env`) to use a different volume.

## Backing up to a USB stick

[scripts/backup-to-usb.sh](./scripts/backup-to-usb.sh) saves the whole blog (posts, tags, series and images) to `blog-backups/` on a mounted USB stick. The blog can keep running. Each run adds a dated file; delete old ones as you see fit.


```bash
sudo mkdir -p /mnt/usb
sudo mount -o uid=$(id -u),gid=$(id -g) /dev/sda1 /mnt/usb
scripts/backup-to-usb.sh /mnt/usb
sudo umount /mnt/usb                      # before unplugging
```

To back up every night at 3 AM, keep the stick mounted (for example with an `/etc/fstab` entry) and add this to `crontab -e`:

```
0 3 * * * /home/<user>/self-host-blog/scripts/backup-to-usb.sh /mnt/usb
```

To restore a backup, with the blog running (this **replaces** the current posts):

```bash
docker exec -i website-db pg_restore --username=website --dbname=blogdb \
  --clean --if-exists --single-transaction < /mnt/usb/blog-backups/blog-YYYYMMDD-HHMMSS.dump
```

## Moving from the self-host repo

On a machine still running the blog from `self-host`, remove the old containers once; the names and ports would otherwise conflict. The database volume is kept.

```bash
docker rm -f website-frontend website-frontend-admin website-backend website-db
docker compose up --build -d              # from this repo
```

