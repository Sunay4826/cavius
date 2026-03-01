# Architecture Decisions

## 1) Backend Architecture: Layered Express Design
The backend is structured by responsibility:
- `routes/`: endpoint declarations + validation middleware
- `controllers/`: request orchestration and response shaping
- `models/`: MongoDB schemas
- `middleware/`: auth, validation, async/error handling
- `services/`: AI provider integration logic
- `config/`: environment and database setup

This keeps routing concerns separate from business logic and provider-specific implementation.

## 2) Authentication and Authorization
JWT-based stateless auth is used for API access control.
- Passwords are hashed before persistence.
- Auth middleware validates bearer token and hydrates `req.user`.
- Task and AI routes are protected, ensuring only authenticated users can access them.

Security model: task queries and mutations are owner-scoped (`owner: req.user._id`) to enforce per-user data isolation.

## 3) Data Model Decisions
Core entities:
- `User`: identity/auth fields
- `Task`: `title`, `description`, `status`, `dueDate`, `owner`

Status is constrained to enum values (`todo`, `in_progress`, `done`) and validated at request level.

## 4) API Design
The API is grouped by bounded contexts:
- `/api/auth/*` for authentication
- `/api/tasks/*` for task domain operations
- `/api/ai/*` for plan generation

This separation makes route ownership explicit and supports future modular scaling.

## 5) AI Integration Strategy
`/api/ai/suggest-tasks` accepts a project context and returns an 8-step action plan.

Design choices:
- Provider abstraction in service layer (`gemini` or `openai`)
- Strict output parsing for predictable UI consumption
- Multi-model/version retry for Gemini model compatibility issues
- Controlled fallback if provider fails (quota/model/network)
- Domain-aware fallback suggestions (including todo/task-manager-specific planning)
- Temporary backoff after Gemini 429 to avoid repeated noisy failures

This ensures the feature is resilient even when external AI APIs are unstable.

## 6) Frontend Architecture
Frontend uses React with route-level separation:
- `/tasks`: task workflow
- `/ai-suggestions`: AI workflow

State and concerns:
- `AuthContext`: token persistence and global auth state
- Axios client: centralized base URL + auth header management
- Componentized UI: auth form, task form, task list, AI suggestions

This improves maintainability and keeps each route focused.

## 7) UX Decisions
- Colorful, high-contrast visual system for stronger presentation quality
- Responsive layout for desktop/mobile
- Improved task creation experience with live draft preview
- Error visibility for backend/API connectivity issues

## 8) Operational Resilience
- MongoDB connection handling with local-friendly defaults
- Port collision handling to avoid full crash on `EADDRINUSE`
- Centralized error middleware for consistent failure semantics

## 9) Tradeoffs
- Single-process Express app is simple and fast for assignment scope, but not microservice-oriented.
- Fallback AI content prioritizes reliability over model creativity during provider failures.
- Client-side optimistic updates improve responsiveness but require careful rollback on API failure.

## 10) Future Improvements
- Add refresh-token flow and token rotation
- Introduce request/response DTO schema contracts
- Add pagination/filter endpoints for large task sets
- Add test suite coverage (unit + integration + e2e)
- Add structured logging + metrics export for observability
