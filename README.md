# Fit Verdict AI

Fit Verdict AI compares two documents — a **profile document** and a
**requirement document** — and returns a clear compatibility verdict backed
by three concise, AI-generated reasons.

Upload or paste both documents, and the analysis engine reads them across
technical skills, experience, technologies, tools, and domain knowledge to
produce one of three verdicts:

- **Qualified** — strong alignment across the dimensions that matter.
- **Almost There** — solid partial alignment, with clear gaps.
- **Not Yet** — significant misalignment against the requirement document.

---

## Features

- Upload PDF, DOCX, or TXT files, or paste text directly, for both documents
- Automatic text extraction and validation
- AI-powered compatibility analysis with a structured, three-reason verdict
- A results dashboard with a verdict reading, reasons, and document summaries
- REST API with clear error handling and status codes
- Fully containerized with Docker and docker-compose

---

## Architecture

```
fit-verdict-ai/
├── backend/                  Django + Django REST Framework API
│   ├── config/                Project settings, URLs, WSGI/ASGI
│   ├── apps/
│   │   ├── documents/          Document upload, extraction, storage
│   │   └── analysis/           Analysis orchestration and results
│   ├── services/
│   │   ├── ai_service.py       AI provider integration (OpenAI-compatible)
│   │   └── document_parser.py  PDF / DOCX / TXT text extraction
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                 Next.js 15 + TypeScript + Tailwind CSS
│   ├── app/                   Home, upload, and results dashboard pages
│   ├── components/            Reusable UI components
│   ├── lib/                    Typed API client
│   └── Dockerfile
│
├── docker-compose.yml
├── .env.example
└── README.md
```

Business logic (document parsing, AI orchestration) lives in `services/`,
kept out of the API views so it stays testable and reusable.

---

## Tech stack

| Layer      | Choice                                             |
|------------|-----------------------------------------------------|
| Frontend   | Next.js 15, TypeScript, Tailwind CSS                |
| Backend    | Python 3.12, Django, Django REST Framework          |
| Database   | PostgreSQL 16                                       |
| AI         | Any OpenAI-compatible chat completions API          |
| Infra      | Docker, docker-compose                              |

---

## Running with Docker (recommended)

**Requirements:** Docker and Docker Compose.

1. Copy the environment example file:

   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and set at least `AI_API_KEY` to a valid API key for your
   AI provider (any OpenAI-compatible endpoint). Adjust `AI_API_BASE_URL`
   and `AI_MODEL` if you're using a different provider or model.

3. Start everything:

   ```bash
   docker-compose up --build
   ```

   This starts three containers:
   - `db` — PostgreSQL 16
   - `backend` — Django API on `http://localhost:8000`
   - `frontend` — Next.js app on `http://localhost:3000`

   The backend container automatically waits for PostgreSQL, applies
   migrations, and collects static files on startup.

4. Open `http://localhost:3000` in your browser.

To stop everything:

```bash
docker-compose down
```

To stop and also remove the database volume:

```bash
docker-compose down -v
```

---

## Running locally without Docker

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Requires a running local PostgreSQL instance matching your .env values
export $(cat ../.env | xargs)     # or set the equivalent env vars manually

python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend expects the API at `NEXT_PUBLIC_API_BASE_URL`
(default `http://localhost:8000/api`) — set this in `frontend/.env.local`
if you're not using the default.

---

## Environment variables

See `.env.example` for the full list. The most important ones:

| Variable                  | Description                                              |
|----------------------------|------------------------------------------------------------|
| `AI_API_KEY`               | API key for your AI provider (required for analysis)      |
| `AI_API_BASE_URL`          | Base URL of an OpenAI-compatible API                       |
| `AI_MODEL`                 | Model name to use for analysis                             |
| `POSTGRES_*`                | Database connection settings                                |
| `DJANGO_SECRET_KEY`        | Django secret key — set a real value outside of development |
| `CORS_ALLOWED_ORIGINS`     | Origins allowed to call the API                             |
| `NEXT_PUBLIC_API_BASE_URL` | API base URL used by the frontend                           |

---

## API documentation

Base path: `/api/`

### `POST /api/documents/upload/`

Uploads a document, either as a file or pasted text.

**Request** (`multipart/form-data`):

| Field  | Type   | Required | Notes                                   |
|--------|--------|----------|-------------------------------------------|
| `type` | string | yes      | `profile` or `requirement`                |
| `file` | file   | one of `file`/`text` | PDF, DOCX, or TXT, up to `MAX_UPLOAD_SIZE_MB` |
| `text` | string | one of `file`/`text` | Pasted document text                     |

**Response** `201 Created`:

```json
{
  "id": "b3f1e6b0-...-b2c1",
  "type": "profile",
  "source": "file",
  "file_name": "profile.pdf",
  "content": "extracted text...",
  "created_at": "2026-07-17T10:00:00Z"
}
```

Errors: `400` for validation issues (bad type, missing file/text, both
provided), `422` if the file's text could not be extracted.

---

### `POST /api/analyze/`

Runs the AI compatibility analysis for two already-uploaded documents.

**Request** (`application/json`):

```json
{
  "profile_document_id": "b3f1e6b0-...-b2c1",
  "requirement_document_id": "a91c2d44-...-9f3a"
}
```

**Response** `201 Created` (success) or `502 Bad Gateway` (AI failure),
always returning the Analysis record:

```json
{
  "id": "6e2a9f10-...-11ab",
  "status": "complete",
  "verdict": "Almost There",
  "reasons": [
    "Strong alignment on core web development experience.",
    "Good coverage of the required technologies.",
    "Some required backend technologies are missing."
  ],
  "error_message": "",
  "profile_document": { "...": "..." },
  "requirement_document": { "...": "..." },
  "created_at": "2026-07-17T10:00:02Z",
  "updated_at": "2026-07-17T10:00:05Z"
}
```

Errors: `400` if either document ID is invalid, mismatched in type, or has
no readable content.

---

### `GET /api/analysis/{id}/`

Retrieves a previously computed analysis result. Returns `404` if the ID
doesn't exist.

---

## Testing

Backend tests cover document upload validation, text extraction,
successful analysis, AI failure handling, and invalid input handling.

```bash
cd backend
python manage.py test
```

Run inside Docker:

```bash
docker-compose exec backend python manage.py test
```
