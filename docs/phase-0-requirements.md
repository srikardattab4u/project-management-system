# Phase 0: Product Scope and Requirements

**Status:** Draft for review. No application code is included in this phase.

## 1. Product goal

Build a web application where teams can organize projects, assign and track work, and collaborate in one shared workspace. The first release should cover the core project workflow reliably, with clear access rules and enough documentation for another developer to run and understand it.

## 2. MVP scope

The initial product should support:

- Account registration and login.
- Role-based access for `ADMIN`, `MANAGER`, and `DEVELOPER`.
- Project creation and project team membership.
- Task creation, assignment, status tracking, and priority.
- A Kanban board for project tasks.
- Task comments and an append-only activity history.
- In-app notifications for relevant work events.
- Role-appropriate dashboards and project summaries.

### Outside the first release

- Email, SMS, or push notifications.
- Live chat or real-time board updates.
- File attachments, time tracking, recurring tasks, and external integrations.
- Single sign-on, billing, or organization administration beyond the project needs.
- Complex custom workflows or user-defined roles.

## 3. Proposed role model

This is a recommended model for review because project access can differ from one project to another:

- **ADMIN:** A system-wide administrator who can manage users and access any project.
- **MANAGER:** A role granted through membership in a particular project. Managers oversee that project's details, team, and tasks.
- **DEVELOPER:** A role granted through membership in a particular project. Developers collaborate on the project and update their assigned work.

The application must never allow a user to select or grant themselves `ADMIN` during public registration. The first administrator should be provisioned through a controlled setup step.

### Proposed permission matrix

| Action | ADMIN | MANAGER | DEVELOPER |
|---|---|---|---|
| Manage platform users | Yes | No | No |
| Create a project | Yes | Yes | Yes, as the project's first manager |
| View a project and its board | Any project | Projects they manage | Projects they belong to |
| Update project details | Any project | Projects they manage | No |
| Add or remove project members | Any project | Projects they manage | No |
| Create, assign, or edit project tasks | Any project | Projects they manage | No, for the first release |
| Update task status | Any task | Any task in managed projects | Tasks assigned to them |
| Comment on project tasks | Any project | Projects they manage | Projects they belong to |
| View project activity | Any project | Projects they manage | Projects they belong to |
| View notifications | Their own | Their own | Their own |

Under this proposal, any signed-in user may create a project; its creator becomes a `MANAGER` of that project. Manager and developer roles belong to project membership, while `ADMIN` remains system-wide.

## 4. Core user stories

1. **Account access:** As a new user, I can register and log in so I can use the workspace. The system validates inputs, stores only a password hash, and does not expose protected data to unauthenticated requests.
2. **Project setup:** As a signed-in user, I can create a project and become its first manager so work has a place to live.
3. **Team access:** As a project manager, I can add or remove members and give each member a project role. Only project members can see that project's work.
4. **Task planning:** As a project manager, I can create tasks, set their priority and due date, and assign them to project members.
5. **Task progress:** As a developer, I can see project tasks and update the status of tasks assigned to me. Other members cannot change my assignments or bypass their permissions.
6. **Kanban workflow:** As a project member, I can view tasks grouped by status; an allowed status change remains saved when I reload the board.
7. **Collaboration history:** As a project member, I can comment on a task and review a dated history of important project and task changes.
8. **Notifications:** As a user, I can see and clear my own in-app notifications when relevant work is assigned or updated.
9. **Dashboard:** As a user, I can see a summary suited to my access, such as my assigned work or a manager's project progress.

## 5. Proposed workflow and data rules

- A task belongs to exactly one project.
- An assigned user must be an active member of the task's project.
- Only a project manager or admin can change project membership or assign work in the first release.
- Developers can update the status of tasks assigned to them; managers can update tasks in their projects.
- Start with three task statuses: `TODO`, `IN_PROGRESS`, and `DONE`.
- Start with three priorities: `LOW`, `MEDIUM`, and `HIGH`.
- Record the actor and timestamp for important changes. Activity history should not be editable through normal application actions.
- Keep notifications in-app for the MVP. Users can only read or update their own notification state.
- Prefer archiving a project over permanently deleting it so its comments and activity history remain understandable.

## 6. Main screens

- Landing page, registration, and login.
- User dashboard.
- Project list and project overview.
- Project member management, available to project managers and admins.
- Project Kanban board and task list.
- Task detail with comments and activity history.
- In-app notification list.
- Admin user-management screen.

The first UI should include clear loading, empty, success, and error states, and work at desktop and mobile widths.

## 7. Quality and security requirements

- Enforce authentication and authorization in the backend; hiding a button in the frontend is not access control.
- Hash passwords with a suitable one-way password encoder. Do not store or log plaintext passwords.
- Keep JWT secrets and database credentials outside source control and frontend files.
- Validate incoming data and return consistent error responses for invalid input, missing resources, and denied access.
- Use transactions for multi-step changes such as creating a project with its initial manager membership.
- Add unit tests for service rules, API tests for authorization and validation, and integration tests against PostgreSQL.
- Keep the frontend to HTML, CSS, and Vanilla JavaScript. Keep the backend as a REST API.

## 8. Decisions to approve before Phase 1

Please confirm or change these proposed defaults:

1. `ADMIN` is system-wide; `MANAGER` and `DEVELOPER` are project-specific membership roles.
2. Any signed-in user may create a project and becomes its first manager.
3. Developers can update only tasks assigned to them; managers create and assign tasks.
4. The first release uses the three statuses and three priorities listed above.
5. Notifications are in-app only; no email or real-time delivery in the first release.
6. Projects are archived instead of permanently deleted.

Phase 0 is complete when these product rules and the MVP boundary are approved. Database entities and API contracts will be designed in Phase 1; implementation begins only after that plan is approved.
