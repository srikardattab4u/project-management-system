# Phase 1: Data Model and ER Diagram

**Status:** Proposed design for review. This document assumes the Phase 0 role and workflow defaults. It adds no Java entities, SQL, migrations, or database tables.

## Design goals

- Keep each project’s work isolated to its members, with a system-wide administrator override.
- Preserve authorship and history when users leave or projects are archived.
- Keep the first schema small enough to implement and test with Spring Data JPA.
- Use PostgreSQL UUID identifiers, relational foreign keys, and UTC timestamps.

## Entity relationship diagram

```mermaid
erDiagram
    USER_ACCOUNT ||--o{ PROJECT : creates
    USER_ACCOUNT ||--o{ PROJECT_MEMBERSHIP : joins
    PROJECT ||--o{ PROJECT_MEMBERSHIP : has
    PROJECT ||--o{ TASK : contains
    USER_ACCOUNT ||--o{ TASK : creates
    PROJECT_MEMBERSHIP o|--o{ TASK : is_assigned
    TASK ||--o{ TASK_COMMENT : has
    USER_ACCOUNT ||--o{ TASK_COMMENT : writes
    PROJECT ||--o{ ACTIVITY_EVENT : records
    TASK o|--o{ ACTIVITY_EVENT : may_describe
    USER_ACCOUNT ||--o{ ACTIVITY_EVENT : performs
    ACTIVITY_EVENT ||--o{ NOTIFICATION : triggers
    USER_ACCOUNT ||--o{ NOTIFICATION : receives
```

`TASK` has a `project_id` and an optional `assignee_membership_id`. The membership association makes project scope explicit: a task can be assigned only to a member of its own project.

## Proposed entities

### `user_accounts`

| Field | Type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `email` | VARCHAR(254) | Required, unique, normalized to lowercase before storage |
| `password_hash` | VARCHAR(255) | Required; contains only the password encoder output |
| `full_name` | VARCHAR(120) | Required |
| `system_admin` | BOOLEAN | Required, defaults to false; never writable through public registration |
| `is_active` | BOOLEAN | Required, defaults to true; deactivation replaces hard deletion |
| `created_at`, `updated_at` | TIMESTAMPTZ | Required; UTC |

`ADMIN` is system-wide and represented by `system_admin`. `MANAGER` and `DEVELOPER` are project-specific roles stored on `project_memberships`. A normal user can have different project roles in different projects.

### `projects`

| Field | Type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `name` | VARCHAR(150) | Required |
| `description` | TEXT | Optional |
| `status` | VARCHAR(20) | Required; `ACTIVE` or `ARCHIVED` |
| `created_by_user_id` | UUID | Required foreign key to `user_accounts` |
| `created_at`, `updated_at` | TIMESTAMPTZ | Required; UTC |
| `archived_at` | TIMESTAMPTZ | Null until archived |

The creator is also inserted as the project's first `MANAGER` in the same transaction. Project names need not be globally unique.

### `project_memberships`

| Field | Type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `project_id` | UUID | Required foreign key to `projects` |
| `user_id` | UUID | Required foreign key to `user_accounts` |
| `role` | VARCHAR(20) | Required; `MANAGER` or `DEVELOPER` |
| `added_by_user_id` | UUID | Required foreign key to `user_accounts` |
| `joined_at` | TIMESTAMPTZ | Required; UTC |
| `left_at` | TIMESTAMPTZ | Null while membership is active |

Add unique constraints on `(project_id, user_id)` and `(project_id, id)`. The second key supports a composite task-assignee foreign key. An active membership is one with `left_at IS NULL`. Keep the row when a member leaves so task and activity references remain valid. Before ending a membership, reassign or unassign the member's open tasks.

### `tasks`

| Field | Type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `project_id` | UUID | Required foreign key to `projects` |
| `title` | VARCHAR(200) | Required; not blank |
| `description` | TEXT | Optional |
| `status` | VARCHAR(20) | Required; `TODO`, `IN_PROGRESS`, or `DONE` |
| `priority` | VARCHAR(20) | Required; `LOW`, `MEDIUM`, or `HIGH` |
| `created_by_user_id` | UUID | Required foreign key to `user_accounts` |
| `assignee_membership_id` | UUID | Optional; references a membership in the same project |
| `due_date` | DATE | Optional; date without a time-of-day |
| `created_at`, `updated_at` | TIMESTAMPTZ | Required; UTC |
| `completed_at` | TIMESTAMPTZ | Set when status becomes `DONE`; cleared if reopened |

The project owns the task. In the first release, managers create, assign, and edit tasks; developers can change the status of tasks assigned to them. A task can remain unassigned. Add a composite foreign key from `(project_id, assignee_membership_id)` to `project_memberships(project_id, id)` so a task cannot reference a member from another project. The service must also verify that the membership and user are active before assigning the task.

### `task_comments`

| Field | Type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `task_id` | UUID | Required foreign key to `tasks` |
| `author_user_id` | UUID | Required foreign key to `user_accounts` |
| `body` | TEXT | Required; 1–5,000 characters after trimming |
| `created_at` | TIMESTAMPTZ | Required; UTC |

Only active project members and admins can comment. Proposed MVP behavior is create-only comments; editing and deleting comments are outside this model unless approved later.

### `activity_events`

| Field | Type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `project_id` | UUID | Required foreign key to `projects` |
| `task_id` | UUID | Optional foreign key to `tasks`; null for project-level events |
| `actor_user_id` | UUID | Required foreign key to `user_accounts` |
| `event_type` | VARCHAR(40) | Required; a stable event key such as `TASK_STATUS_CHANGED` |
| `details` | JSONB | Required; structured before/after values where relevant |
| `created_at` | TIMESTAMPTZ | Required; UTC |

Activity rows are append-only through application behavior. For task events, the service must ensure the task belongs to the event's project. Do not put passwords, JWTs, or other secrets in event details.

### `notifications`

| Field | Type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `recipient_user_id` | UUID | Required foreign key to `user_accounts` |
| `activity_event_id` | UUID | Required foreign key to `activity_events` |
| `created_at` | TIMESTAMPTZ | Required; UTC |
| `read_at` | TIMESTAMPTZ | Null until read |

Add a unique constraint on `(recipient_user_id, activity_event_id)` to prevent duplicate delivery of the same event to the same user. Users can view and update only their own notification rows. The MVP stores in-app notifications only.

## Relationship summary

- A user can create many projects; each project has one creator.
- A project has many memberships and tasks. A user can belong to many projects through memberships.
- Each membership has one project role. The same user may be a manager in one project and a developer in another.
- A task belongs to one project, has one creator, and has zero or one assignee membership from that project.
- A task has many comments and activity events. A comment has one author.
- A project has many activity events; a project-level event may have no task.
- An activity event can produce notifications for several recipients. Each notification belongs to one recipient.

## Constraints and indexes to carry into implementation

- Store UUID primary keys and normalized lowercase email addresses. Enforce uniqueness on `user_accounts.email`.
- Use `VARCHAR` values with database `CHECK` constraints for the initial statuses, priorities, and project roles. Map Java enums as strings, not ordinal numbers.
- Enforce required fields, length limits, and positive comment length in both request validation and database constraints where practical.
- Index memberships by `(user_id, project_id)` for “my projects” queries.
- Index tasks by `(project_id, status)`, `(assignee_membership_id, status)`, and `(project_id, due_date)`.
- Index comments by `(task_id, created_at)` and activity by `(project_id, created_at)`.
- Index notifications by `(recipient_user_id, read_at, created_at)` for unread and recent notification queries.
- Prefer `RESTRICT`/`NO ACTION` for user, project, and task history references. Deactivate users and archive projects instead of cascading away work history.
- Use `@Transactional` for project creation plus first-manager membership, membership changes, task assignment/status changes plus activity events, and activity event plus notification creation.

## Items to confirm before implementation

1. Approve the system-wide admin and project-specific manager/developer model from Phase 0.
2. Confirm create-only task comments for the MVP.
3. Confirm task `DONE` may be reopened and `completed_at` cleared.
4. Decide whether task deletion is excluded in favor of keeping tasks in history.
5. Confirm that JWT access tokens are stateless for the first release; refresh-token storage and token revocation are not modeled here.

Phase 1 is ready for review. The next phase should map this design to JPA entities and database configuration only after these decisions are accepted.
