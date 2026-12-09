# Project Management & Collaboration System

A full-stack application for managing projects, teams, tasks, and collaboration. This repository is being built in phases. At this stage it contains the backend foundation, PostgreSQL development setup, and a static frontend shell; authentication and project/task workflows are not implemented yet.

## Technology

- Java 21 and Spring Boot 4.2.0
- Spring MVC, Spring Security, Spring Data JPA, Hibernate, and Bean Validation
- Maven
- PostgreSQL 18 with Docker Compose
- HTML5, CSS3, Vanilla JavaScript, and Fetch API
- JUnit 5, Mockito, and Spring test support

## Project layout

```text
.
├── src/main/java/com/srikar/pms/
│   ├── config/       # Security and CORS configuration
│   ├── controller/   # HTTP endpoints
│   ├── dto/          # API request/response types
│   ├── entity/       # JPA entities (later phase)
│   ├── exception/    # Global error handling (later phase)
│   ├── repository/   # Database access (later phase)
│   ├── security/     # Authentication components (later phase)
│   └── service/      # Business logic (later phase)
├── src/main/resources/application.properties
├── src/test/java/com/srikar/pms/
├── frontend/
│   ├── css/
│   ├── js/
│   └── assets/images/
├── database/
├── docs/
├── docker-compose.yml
├── .env.example
└── pom.xml
```

The data model and ER diagram are documented in `docs/phase-1-data-model.md`. No domain tables exist yet; Hibernate is configured to validate mappings rather than create or alter tables.

## Prerequisites

- JDK 21
- Maven 3.6.3 or later
- Docker Desktop with the engine available to WSL2
- Node.js for the included dependency-free frontend development server
- VS Code is recommended; run backend commands in the Ubuntu WSL terminal

The current environment has Java 21 and Maven in WSL, Docker Compose available through Docker Desktop, and Node.js on Windows. The frontend server can be started from Windows PowerShell at the repository path.

## Local environment

In the WSL Ubuntu terminal, from the repository root:

```bash
cp .env.example .env
```

Edit `.env` and replace `DB_PASSWORD` with a local development password. The `.env` file is ignored by Git. Spring Boot loads it when started from the repository root; process environment variables can override it.

## Start PostgreSQL

From the repository root:

```bash
docker compose up -d postgres
docker compose ps
```

Compose creates the `project_management_db` database and stores data in a named volume. Stop the service with `docker compose down`; this preserves database files. Use `docker compose down -v` only when you intentionally want to delete the local database volume.

## Run the backend

With PostgreSQL running, in the WSL Ubuntu terminal:

```bash
TZ=UTC mvn spring-boot:run
```

The UTC process timezone avoids a PostgreSQL JDBC connection error on hosts whose local timezone name is not recognized by PostgreSQL. Stop the backend with `Ctrl+C`. Run automated tests with `TZ=UTC mvn test`.

## Run the frontend

Port 5500 is occupied by a local Oracle listener in the current environment, so the development server defaults to 5501. In a separate Windows PowerShell terminal, from the repository root:

```powershell
$env:FRONTEND_PORT = "5501"
node frontend/server.js
```

Open `http://localhost:5501`. Port 5500 can be used by setting `FRONTEND_PORT` to `5500` when it is available. Stop the frontend server with `Ctrl+C`.

## Initial endpoint

| Method | Path | Access | Response |
|---|---|---|---|
| `GET` | `/api/health` | Public | `{"status":"UP","message":"Project Management System Backend is Running"}` |

The landing page calls `http://localhost:8080/api/health` through `frontend/js/api.js`. CORS allows the intended `http://localhost:5500` origin and the current fallback `http://localhost:5501`; credentialed requests are disabled. Other API paths are denied until later authentication and authorization phases.

## Production note

The frontend can be hosted separately behind a static web server, with the API URL and CORS allowlist set for that environment. Alternatively, static files can be placed under Spring Boot's `src/main/resources/static` for same-origin serving. Database credentials must remain on the server and must never be placed in frontend files.

## Roadmap

1. Product requirements and role rules
2. Data model and ER diagram
3. Environment, database, health endpoint, and frontend foundation
4. Registration, login, password hashing, and JWT authentication
5. Role checks and project membership
6. Projects and team assignment
7. Tasks and task assignment
8. Kanban board
9. Comments and activity history
10. In-app notifications
11. Dashboard and analytics
12. Integration tests, security review, documentation, and deployment
