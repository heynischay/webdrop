# Webdrop

Anonymous, self-destructing file, photo, and text sharing. No accounts, no apps, no quality loss.

Drop something on one device, scan the QR code on another, and it opens. Everything expires automatically.

**Live demo:** Soon **

---

## Features

- **No signup:** create a drop and get a link instantly
- **Text, files, and photos:** share any of them in one drop
- **QR code for every link:** generated in the browser, handy for phone-to-laptop transfers
- **Original quality:** files and photos are stored and served byte-for-byte, with no recompression
- **Auto-expiry:** 1 hour, 24 hours, or 7 days
- **Burn after read:** optional one-time links
- **Photo galleries:** multi-photo drops with thumbnails, a full-screen viewer, and download-all as zip
- **Optional password** on a drop
- **Delete link:** the uploader gets a secret URL to delete a drop early
- **Abuse protection:** per-IP rate limiting, size caps, and a report button

## How it works

```
Browser ──HTTPS──► Nginx ──► Express API ──► Redis   (drop metadata, TTLs, rate limits)
                                 │
                                 └──────────► Disk volume (original files + thumbnails)
```

1. The browser sends text or files to `POST /api/drops` (streamed, never fully buffered in memory).
2. The API generates an unguessable ID, writes the file bytes to disk, and stores metadata in Redis with a TTL.
3. The browser shows the link and a QR code.
4. Whoever opens `/d/<id>` sees the drop until it expires or is burned.
5. A cleanup job removes expired files from disk.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | Next.js, TypeScript, `qrcode` |
| API | Node.js, Express, TypeScript, `busboy`, `nanoid` |
| Data | Redis (metadata, expiry, rate limiting) |
| Files | Docker volume on disk (S3-compatible storage is a possible later upgrade) |
| Images | `sharp` (thumbnails only, originals are never modified) |
| Zip | `archiver` |
| Infra | Docker Compose, Nginx, Let's Encrypt, EC2 |
| CI/CD | GitHub Actions |

## Project structure

```
webdrop/
├── apps/
│   ├── web/              # Next.js frontend
│   └── api/              # Express API + cleanup job
├── nginx/                # Nginx config
├── docker-compose.yml
├── .github/workflows/    # CI/CD pipeline
└── README.md
```

## Getting started

### Prerequisites

- Node.js 20+
- Docker and Docker Compose

### Run locally

```bash
git clone https://github.com/<your-username>/webdrop.git
cd webdrop
cp .env.example .env
docker compose up --build
```

- Web: http://localhost:3000
- API: http://localhost:4000

### Environment variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `4000` |
| `REDIS_URL` | Redis connection string | `redis://redis:6379` |
| `DATA_DIR` | Where files are stored | `/data/drops` |
| `PUBLIC_URL` | Public base URL, used for links | `http://localhost:3000` |
| `MAX_FILE_SIZE_MB` | Per-file upload limit | `25` |
| `MAX_DROP_SIZE_MB` | Total size limit per drop | `200` |
| `RATE_LIMIT_PER_HOUR` | Drops allowed per IP per hour | `20` |
| `CLEANUP_INTERVAL_MIN` | How often the cleanup job runs | `5` |

## API

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/drops` | Create a drop (text or multipart files) |
| `GET` | `/api/drops/:id` | Get drop metadata |
| `GET` | `/api/drops/:id/files/:n` | Download the original file |
| `GET` | `/api/drops/:id/thumbs/:n` | Get a thumbnail |
| `GET` | `/api/drops/:id/zip` | Download all files as a zip |
| `DELETE` | `/api/drops/:id?token=...` | Delete a drop early |
| `POST` | `/api/drops/:id/report` | Report a drop |

### Example

```bash
curl -X POST http://localhost:4000/api/drops \
  -F "expiresIn=24h" \
  -F "burnAfterRead=false" \
  -F "files=@photo.jpg"
```

## Data model

**Redis**

| Key | Type | Purpose |
|---|---|---|
| `drop:{id}` | hash (with TTL) | type, expiry, burn flag, password hash, delete-token hash, view count, file list |
| `drops:expiry` | sorted set | expiry times, used by the cleanup job |
| `rate:{ip}:{window}` | counter | per-IP rate limiting |
| `report:{id}` | counter | abuse reports |

**Disk**

```
/data/drops/<id>/original/<filename>
/data/drops/<id>/thumbs/<n>.webp
```

## Design decisions

- **Originals are never re-encoded.** Thumbnails are separate files, and downloads always serve the uploaded bytes.
- **Streaming everywhere.** Uploads and downloads are streamed to keep memory flat with large files.
- **Atomic burn-after-read.** Uses an atomic Redis operation so two simultaneous viewers cannot both read a one-time drop.
- **Cleanup does not rely only on Redis expiry events.** A periodic sweep over the expiry index is the safety net that deletes files from disk.
- **Anonymous by design.** Rate limits, size caps, short default expiry, and a report button reduce abuse.

## Deployment

1. Provision an EC2 instance (2 GB RAM or more recommended) with Docker installed.
2. Point your domain or subdomain at the instance.
3. Set up HTTPS with Let's Encrypt in the Nginx container.
4. Make sure Nginx allows large uploads:

   ```nginx
   client_max_body_size 250m;
   proxy_request_buffering off;
   ```

5. Mount a persistent volume for `/data` and `docker compose up -d`.
6. CI/CD: pushing to `main` runs lint and tests, builds images, and deploys over SSH.

## Roadmap

- [ ] Text drops with expiry and burn-after-read
- [ ] File upload and download
- [ ] QR codes and copy-link UX
- [ ] Multi-photo galleries and thumbnails
- [ ] Rate limiting, report button, optional password
- [ ] Cleanup job
- [ ] CI/CD and production deployment
- [ ] Resumable uploads (tus)
- [ ] Optional client-side encryption for text
- [ ] S3-compatible storage

## Known limitations

- Drops are temporary by design; this is not long-term storage.
- HEIC photos may not preview in every browser, but they download unchanged.
- Local disk storage means a single-server setup for now.

## License

MIT _(or your choice)_
