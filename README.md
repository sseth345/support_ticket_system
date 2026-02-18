# Support Ticket System

A full-stack support ticket system with AI-powered auto-classification.

## Stack
- **Backend**: Django + Django REST Framework + PostgreSQL
- **Frontend**: React
- **LLM**: Google Gemini Flash (free tier — no credit card required)
- **Infrastructure**: Docker + Docker Compose

## Quick Start

### Step 1 — Get a FREE Gemini API key (no credit card)
1. Go to https://aistudio.google.com/apikey
2. Sign in with your Google account
3. Click "Create API Key" — it's instant and free
4. Free limits: 1,500 requests/day, 1M tokens/day

### Step 2 — Create your local .env file
In the project root folder, create a file called `.env`:
```
GEMINI_API_KEY=paste_your_key_here
```
⚠️ This file is in .gitignore and will NEVER be committed or submitted.

### Step 3 — Run everything
```bash
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api/

### Step 4 — Test with Postman

| Method | URL | Description |
|--------|-----|-------------|
| GET | `http://localhost:8000/api/tickets/` | List all tickets |
| POST | `http://localhost:8000/api/tickets/` | Create ticket |
| PATCH | `http://localhost:8000/api/tickets/<id>/` | Update ticket |
| GET | `http://localhost:8000/api/tickets/stats/` | Get stats |
| POST | `http://localhost:8000/api/tickets/classify/` | AI classify |

**POST /api/tickets/ body:**
```json
{
  "title": "Can't login",
  "description": "I forgot my password and the reset email is not arriving",
  "category": "account",
  "priority": "medium"
}
```

**POST /api/tickets/classify/ body:**
```json
{
  "description": "The app crashes every time I try to upload a file"
}
```

## LLM Choice: Google Gemini Flash (Free Tier)

I chose **Google Gemini 1.5 Flash** because:
1. Completely free — no billing account or credit card needed
2. Generous free limits (1,500 req/day) — far exceeds any testing needs
3. Fast response time — ideal for real-time suggestions as the user types
4. Reliable structured JSON output with low temperature settings

## Key Security: Your API Key Never Leaves Your Machine
- The `.env` file is listed in `.gitignore` — git will never track it
- `docker-compose.yml` reads the key via `env_file: .env` at runtime
- The submitted zip contains NO actual key — only `.env.example` with a placeholder
- The backend reads the key only from the environment variable `GEMINI_API_KEY`

## Design Decisions

- **Debounced classification**: The classify API is called 800ms after the user stops typing (min 20 chars). Avoids excessive API calls.
- **Graceful degradation**: If the LLM API is down or key is missing, the form still works — dropdowns stay empty for manual selection.
- **DB-level aggregation**: Stats endpoint uses Django ORM `annotate(Count(...))` — no Python loops.
- **maxOutputTokens: 60**: Caps Gemini response to a tiny amount — the JSON reply is ~50 chars. Ensures minimal token usage.

## Project Structure
```
support-ticket-system/
├── .env.example         ← copy to .env and add your key
├── .gitignore           ← .env is blocked from commits
├── docker-compose.yml
├── README.md
├── backend/
│   ├── core/            # Django settings & URLs
│   ├── tickets/         # models, views, serializers, llm_service
│   ├── Dockerfile
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/  # TicketForm, TicketList, StatsDashboard
    │   ├── api.js
    │   └── App.js
    └── Dockerfile
```
