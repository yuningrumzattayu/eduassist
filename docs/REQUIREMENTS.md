# EduAssist Requirements

## 1. Purpose and Source Priority

This document records the requirements understood for EduAssist after reviewing all project documents available on 8 December 2026.

Phase 02 update: the approved schema now fixes the enum values, score component ranges, scoring-version default, family-data constraints, NISN format, and uniqueness per student/academic year. See [DATABASE.md](DATABASE.md) for these decisions. The initial design questions below record the Phase 01 baseline. Score calculation bands, recommendation thresholds, and workflow transitions remain open.

Source priority:

1. `Take Home Test.pdf` — primary company requirement.
2. The approved phase brief — delivery constraints and selected technology.
3. ERD, system architecture, API workflow, and UI mockup — proposed solution design and assumptions.

The company brief is intentionally high-level. The supporting documents add implementation detail but do not override it. No direct conflict was found among the documents. Details that are not stated in the company brief are identified below as solution assumptions.

## 2. Company Requirements (Primary Source)

### Business problem

- A school with more than 1,000 students runs an educational-aid program for students who need financial support.
- The current workflow is manual: students collect personal data and supporting documents such as SKTM, submit them to an operator, the operator records them in Microsoft Excel, an assessor evaluates applications, recommended students proceed to a home survey, and the school determines eligibility from the survey result.
- The manual process consumes substantial time and effort and creates risks of data-entry errors and inconsistent assessments.

### Desired outcome

- Build a simple application that improves the efficiency of educational-aid submissions.
- Automate administration, data processing, and the initial assessment before the home-survey stage.
- The application must be runnable and demonstrable.
- Dummy or synthetic data may be used.
- Supporting documents may be simulated; external document-verification integration is not required.
- Deployment to a public server is not required.

### Expected delivery

- Source code in a Git repository.
- A runnable application and sample demonstration data.
- A README that explains the problem, solution approach, assumptions and technical decisions, local setup, limitations, and possible future development.
- Prefer solution quality, correct data processing, and implementation simplicity over feature count or technical complexity.
- A production-ready application is not expected; prioritize the core problem within the 24-hour deadline.

## 3. Approved Solution Scope and Assumptions

The following details come from the phase brief and supporting designs rather than explicit statements in the company PDF.

### Roles

- `STUDENT`: submits an application and follows its status.
- `OPERATOR`: reviews submitted data/documents and either requests revision or verifies the application.
- `ASSESSOR`: reviews assessment/ranking information and records a recommendation and home-survey result.
- `ADMIN`: records the final approval or rejection and accesses reporting views.

Exact endpoint-level permissions remain to be confirmed when authentication and authorization enter scope.

### Proposed application workflow

1. A student submits an application (`SUBMITTED`).
2. An operator reviews it. Incomplete applications enter `NEEDS_REVISION` and can be resubmitted.
3. Verification and rule-based scoring are proposed as one transaction; a successfully scored application becomes `ASSESSED`.
4. An assessor records whether the applicant is recommended. Recommended applicants proceed to a survey; non-recommended applicants do not.
5. An assessor records the home survey (`SURVEY_COMPLETED`).
6. An admin records the final decision (`APPROVED` or `REJECTED`).

The diagrams also show `RECOMMENDED` and `NOT_RECOMMENDED`. Their exact representation—application statuses, recommendation values, or both—must be finalized before schema implementation.

### Assessment principles

- Initial assessment uses transparent, rule-based weighted scoring, not machine learning.
- Scoring supports prioritization and the survey recommendation; it is not the final aid decision.
- The proposed score components are income per capita, number of dependents, parental employment, and housing status.
- No authoritative weights, category mappings, recommendation threshold, tie-breaking rule, or scoring version definition are documented. These must not be invented.

### Proposed data model

The ERD proposes:

- `users`: identity, credentials, and role.
- `students`: one-to-one student profile linked to a user, including NISN, class, and address.
- `applications`: one application per student and academic year, economic data, workflow status, verification data, and final-decision data.
- `documents`: simulated supporting-document metadata linked to an application.
- `assessments`: one score breakdown per application, total score, scoring version, and optional assessor review.
- `surveys`: one home-survey result per application, assigned assessor, findings, and recommendation.

The ERD states that ranking is calculated rather than persisted. Cardinalities, deletion behavior, enum values, data ranges, audit requirements, and file-storage policy must be confirmed during schema design.

### Proposed interface

The UI mockup proposes:

- A shared login screen.
- Student dashboard, multi-step aid-application form, and status timeline.
- Operator dashboard and application-verification screen.
- Assessor ranking, score-detail, and survey-input screens.
- Admin dashboard, final-decision screen, and reporting navigation.
- Indonesian user-facing copy, clear role-based navigation, responsive layouts, status badges, and consistent visual feedback.

Values, names, dates, counts, rankings, and scores shown in the mockup are illustrative only and are not business rules or acceptance-test fixtures.

## 4. Technical Requirements

- Use a layered monolithic REST API.
- Backend stack: Node.js 24, JavaScript/CommonJS, Express 5, PostgreSQL 18, Sequelize 6 with Sequelize CLI, `pg`, and `pg-hstore`.
- Use bcryptjs and JWT helpers when authentication enters scope; Zod for input validation; Helmet and CORS for HTTP hardening; Jest and Supertest for tests.
- Separate `server/app.js` from `server/bin/www.js` so HTTP behavior can be tested without opening a listening socket.
- Use class-based controllers, services for complex business logic, and transactions for multi-table consistency.
- Use environment variables for credentials and secrets and separate development/test databases.
- Use `camelCase` in JavaScript, `snake_case` in PostgreSQL, and `kebab-case` in endpoint paths.
- Never persist unvalidated, non-whitelisted request bodies.

## 5. Phase 01 Acceptance Criteria

- Backend npm project and Sequelize CLI directory structure exist under `server/` with `package-lock.json`.
- `server/config/config.js` reads PostgreSQL settings from environment variables and keeps development and test database names separate.
- `.env.example` contains only safe placeholders/defaults.
- Express uses JSON parsing, CORS, Helmet, basic routing, and a global error handler.
- `GET /api/v1/health` works without a database connection and returns HTTP 200 with:

```json
{
  "success": true,
  "message": "EduAssist API is running"
}
```

- Jest and Supertest cover the health endpoint.
- npm scripts support start, development watch mode, tests, database creation, migration, and seeding.
- No business model/migration, authentication, authorization, workflow, scoring engine, frontend, database creation, migration execution, or seeding is included in this phase.

## 6. Open Business Decisions for Later Phases

- Exact scoring weights, bands, threshold, tie handling, versioning, and explanation shown to users.
- Exact workflow state machine and whether recommendation outcomes are states or separate values.
- Complete role-permission matrix, including who may revise or resubmit an application.
- Required documents, document types, upload constraints, and storage/retention approach.
- Eligibility rules, academic-year lifecycle, and whether one application per student/year is always correct.
- Data validation ranges for income, family members, dependents, dates, NISN, and free-text fields.
- Survey assignment process and whether non-recommended cases may be overridden for survey.
- Final-decision authority, audit trail, reason requirements, and whether decisions can be changed.
- Reporting/export requirements and sample-data volume.
- Privacy, retention, backup, accessibility, and operational non-functional requirements.

These decisions are deliberately left open rather than inferred from example UI data.
