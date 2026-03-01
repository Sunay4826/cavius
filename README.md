# Cavius Task Manager

Full-stack task management application with JWT authentication, protected task CRUD APIs, MongoDB persistence, and AI-powered implementation plan generation.

## Live Features
- User registration and login (JWT auth)
- Protected task CRUD per user
- AI suggestions route with 8-step output
- Provider + resilient fallback behavior for AI
- Split frontend routes:
  - `/tasks`
  - `/ai-suggestions`
- Colorful responsive UI with improved task creation workflow

## Tech Stack
- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express, Mongoose, express-validator
- Database: MongoDB
- AI Providers: Gemini / OpenAI (with fallback strategy)

## Project Structure
- `backend/` Express API
- `frontend/` React app
- `ARCHITECTURE.md` architecture decisions

## Prerequisites
- Node.js 18+
- npm 9+
- MongoDB local or remote URI

## Setup

### 1) Clone
```bash
git clone https://github.com/Sunay4826/cavius.git
cd cavius
```

### 2) Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Default backend URL: `http://localhost:5001`

### 3) Frontend
Open a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Default frontend URL: `http://localhost:5173`

## Environment Variables

### Backend (`backend/.env`)
- `PORT` default `5001`
- `MONGODB_URI` default `mongodb://127.0.0.1:27017/cavius_assignment`
- `JWT_SECRET`
- `JWT_EXPIRES_IN` (default `7d`)
- `GEN_AI_PROVIDER` (`gemini` or `openai`)
- `GEMINI_API_KEY`
- `GEMINI_MODEL` (default `gemini-2.0-flash`)
- `GEMINI_API_VERSION` (default `v1beta`)
- `OPENAI_API_KEY`
- `OPENAI_MODEL` (default `gpt-4o-mini`)

### Frontend (`frontend/.env`)
- `VITE_API_URL` default `http://localhost:5001/api`

## API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (protected)

### Tasks (protected)
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

### AI (protected)
- `POST /api/ai/suggest-tasks`

Request body:
```json
{
  "context": "Build onboarding flow and improve activation"
}
```

## AI Behavior
- Provider first (Gemini/OpenAI)
- Returns exactly 8 actionable steps when provider responds correctly
- If provider fails (e.g., 404 model mismatch, 429 rate limit), backend returns domain-aware fallback suggestions
- Includes short-term cooldown on repeated Gemini 429 to avoid request spam

## Validation & Error Handling
- Input validation via `express-validator`
- Centralized error middleware for consistent responses
- JWT error handling (`invalid` / `expired` token)
- Helpful frontend network error messaging for API connectivity issues

## Build Commands

### Frontend production build
```bash
cd frontend
npm run build
```

### Backend start (non-nodemon)
```bash
cd backend
npm start
```

## Demo Video
- Google Drive: https://drive.google.com/file/d/1ou0gRwuJVbiTqwWpsrt7RsdKDrBy95JC/view?usp=sharing

## Notes
- `.env` files are excluded from git by default.
- If preferred backend port is already used, server may move to next available port. Update `VITE_API_URL` accordingly.
