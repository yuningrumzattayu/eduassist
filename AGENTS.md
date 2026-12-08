# EduAssist Development Guide

## Project Goal

EduAssist digitizes the administration, submission, document verification, and initial assessment of educational-aid applications for a school with more than 1,000 students. Initial scoring is transparent and rule-based. It supports the survey recommendation and does not replace the school's final decision.

## Requirement Sources

Use the following priority when requirements differ:

1. `docs/Take Home Test.pdf` is the primary company requirement.
2. The current user-approved phase brief defines implementation scope and constraints.
3. `docs/EduAssist_ERD.drawio`, `docs/EduAssist_System_Architecture.drawio`, `docs/EduAssist_API_Flow.drawio`, and `docs/EduAssist_UI_Mockup.png` are solution designs and may contain assumptions.
4. `docs/REQUIREMENTS.md` summarizes the currently understood requirements and open questions.

Do not invent business rules, scoring weights, thresholds, status transitions, or permissions that are not documented or approved. Record ambiguities and ask for a decision when they affect implementation.

## Technology Baseline

- Backend: Node.js 24, JavaScript, CommonJS, Express 5, PostgreSQL 18, Sequelize 6, and Sequelize CLI.
- Validation and security: Zod, Helmet, CORS, bcryptjs, and jsonwebtoken.
- Testing: Jest and Supertest.
- Frontend (future phase): React, Vite, JavaScript/JSX, Tailwind CSS 4, shadcn/ui, Redux Toolkit, Axios, React Router, and Lucide React.
- Package manager: npm. Keep `package-lock.json` committed.
- Do not introduce TypeScript, Docker, a cloud database, or a second package manager without explicit approval.

## Architecture and Code Conventions

- Use a layered monolith with REST endpoints under `/api/v1`.
- Keep the HTTP listener in `server/bin/www.js` and export the Express application from `server/app.js` for Supertest.
- Keep controllers focused on HTTP concerns. Use class-based controllers with `static async` methods.
- Put complex application workflows, scoring, and multi-model operations in services.
- Use Sequelize CLI models, migrations, and seeders. Do not use `sequelize.sync()` as schema management.
- Use database transactions for operations that must update multiple records atomically.
- Validate and whitelist request fields before persistence. Never mass-assign `req.body`.
- Use authentication, role authorization, and a global error handler when those features enter scope.
- Use `camelCase` for JavaScript variables/functions, `snake_case` for PostgreSQL tables/columns, and `kebab-case` for endpoint paths.
- Use English for source-code identifiers and Indonesian for user-facing messages and project explanations.
- Prefer the simplest implementation that preserves business correctness, data integrity, and testability.
- Apply Clean Code, separation of concerns, SRP, DRY, KISS, and YAGNI pragmatically. Use descriptive names, named domain limits, and small testable functions. Keep complex business rules in services and centralize error handling. Introduce abstractions only for a concrete need.
- Consult current official documentation for the installed dependency versions. Retain JavaScript CommonJS and stable Sequelize 6.
- The user handles Git manually, including staging, committing, pushing, creating branches, and opening pull requests.

## Database and Environment Safety

- Read database settings and secrets from environment variables. Never commit credentials or a populated `.env` file.
- Keep development and test databases separate. Automated tests must never target `DB_NAME`; they use `DB_TEST_NAME` when a database is required.
- Never guess a PostgreSQL password.
- Do not run database creation, migrations, destructive SQL, or seeders unless the current phase/request explicitly authorizes it.
- Use migrations for schema constraints and indexes, and validate the same invariants at the application boundary where appropriate.

## Testing and Delivery

- Add or update tests for every implemented behavior, including success and relevant failure cases.
- Keep health checks independent of the business database unless a later requirement explicitly adds a readiness check.
- Before handing off, run the relevant tests and a startup or endpoint smoke test. Report commands, results, limitations, and unverified assumptions truthfully.
- Preserve user changes and original documents. Do not overwrite project evidence, push Git commits, or expand into the next phase without approval.

## Current Phase Boundary

Phase 02 covers the six business tables, Sequelize associations, constraints, demo data, password hashing, and database tests. Work against separate local EduAssist development and test databases. Stop after this phase for review. See `docs/DATABASE.md` for the approved schema.
