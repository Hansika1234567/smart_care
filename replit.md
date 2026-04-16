# AI Healthcare Assistant

## Overview

A full-stack AI-powered healthcare assistant module built with React + TypeScript (frontend) and Express.js (backend) with PostgreSQL. Designed to be standalone and API-based for easy integration.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Charts**: Recharts
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)

## Features

1. **AI Chatbot** (`/chat`) — Keyword-based health assistant with multilingual support (English, Hindi, Telugu) and voice input
2. **Health Dashboard** (`/`) — Real-time vitals charts (heart rate, BP, SpO2, glucose, temperature), weekly/monthly/daily trends
3. **Health History** (`/history`) — Alerts, medication adherence, doctor visit records
4. **Government Schemes** (`/schemes`) — Filterable list of Indian healthcare schemes (Ayushman Bharat, ESIC, PMSBY, etc.)
5. **Ambulance Tracker** (`/ambulance`) — Simulated real-time ambulance tracking with ETA
6. **AI Insights** (`/insights`) — 7-day trend analysis with recommendations
7. **Health Report** (`/report`) — Printable PDF health summary

## API Endpoints

- `POST /api/chat` — AI chatbot (supports en/hi/te)
- `GET /api/insights` — 7-day AI health analysis
- `POST /api/health-data` — Log a health reading
- `GET /api/health-data?period=weekly` — Get readings (daily/weekly/monthly)
- `GET /api/history` — Full health history
- `GET /api/schemes?age=&income=` — Government schemes with filters
- `GET /api/ambulance` — Simulated ambulance location
- `POST /api/anomaly` — Rule-based anomaly detection (Normal/Risk/Critical)
- `GET /api/medications` — Medication adherence records
- `GET /api/doctor-visits` — Doctor visit records
- `GET /api/dashboard-summary` — Dashboard stats aggregates

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Architecture

```
artifacts/
  healthcare-assistant/   # React + Vite frontend (served at /)
  api-server/             # Express backend (served at /api)
lib/
  api-spec/               # OpenAPI spec + codegen config
  api-client-react/       # Generated React Query hooks
  api-zod/                # Generated Zod validators
  db/                     # Drizzle ORM + PostgreSQL schema
```

## Database Tables

- `health_data` — vital readings (HR, BP, SpO2, glucose, temperature, status)
- `alerts` — anomaly alerts triggered by critical readings
- `medications` — medication adherence records
- `doctor_visits` — doctor visit notes and prescriptions
