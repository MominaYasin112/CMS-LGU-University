# UniCallManager

Web application for university admission offices to manage phone calls to prospective students.

**Stack:** React + Tailwind CSS · Node.js + Express · PostgreSQL + Prisma · Docker Compose

## Features

- **Admin:** Upload student lists (Excel), manage interns, view dashboards & reports, audit logs, invite admins
- **Intern:** View assigned students, log call outcomes, set follow-up reminders, track personal stats
- **Shared:** Role-based access, pipeline status tracking, search & filter, CSV export
- **Optional AI:** Note polishing, sentiment analysis, message drafting (requires `ANTHROPIC_API_KEY`)

## Quick Start with Docker

```bash
docker-compose up -d --build
```

Open **http://localhost:3000**

**Default admin credentials** (created on first run):
- Email: `admin@unicallmanager.local`
- Password: `admin123`

## Local Development

### Prerequisites

- Node.js 20+
- PostgreSQL 16+ (or use Docker for DB only)

### Database

```bash
docker-compose up -d db
```

### Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma db push
node prisma/seed.js
npm run dev
```

API runs at **http://localhost:5000**

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:3000** (proxies API to port 5000)

### Create Additional Admin

```bash
cd backend
npm run create-admin -- "Admin Name" admin@example.com yourpassword
```

## Excel Upload Format

| Name | Phone | Email | Program | Department |
|------|-------|-------|---------|------------|
| John Doe | +1234567890 | john@example.com | BSc Computer Science | Computer Science |

Download the template from **Upload Data** in the admin panel. Department is auto-detected from program if omitted.

## Environment Variables

See `backend/.env.example` for all options:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for JWT tokens |
| `SMTP_*` | Email for intern approval & admin invites (optional) |
| `ANTHROPIC_API_KEY` | AI features (optional) |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Intern registration |
| GET | `/api/students` | List students |
| POST | `/api/upload/students` | Upload Excel |
| POST | `/api/call-logs` | Log a call |
| GET | `/api/reminders/today` | Today's follow-ups |
| GET | `/api/dashboard/admin` | Admin dashboard stats |
| GET | `/api/dashboard/intern` | Intern dashboard stats |
| POST | `/api/ai/polish` | AI note polishing |
| GET | `/api/audit-logs` | Audit trail (admin) |

## Project Structure

```
├── backend/          # Express API + Prisma
├── frontend/         # React + Vite + Tailwind
├── docker-compose.yml
└── srs_document.pdf  # Requirements specification
```

## License

© 2026 Momina Yasin — UniCallManager
