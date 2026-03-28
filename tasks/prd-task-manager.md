# PRD: Minimalist Task Manager

## Introduction

A lightweight, Jira-inspired task manager built for solo developers who want focused personal productivity without the bloat. Users can manage tasks through a toggleable Kanban board or list view, with basic metadata (priority, assignee, labels) and a clean web interface backed by an API and database — ready to scale to small teams if needed.

## Goals

- Provide a fast, distraction-free task management experience
- Support both Kanban and list views with instant toggle
- Allow basic task metadata: priority, assignee, labels/tags
- Persist data via a backend API and database
- Keep the UI minimal — no clutter, no onboarding friction

## User Stories

### US-001: Project setup and database schema
**Description:** As a developer, I need a database schema and API foundation so the app has a stable data layer to build on.

**Acceptance Criteria:**
- [ ] Database has `tasks` table with fields: id, title, description, status, priority, assignee_id, created_at, updated_at
- [ ] Database has `labels` table and `task_labels` join table
- [ ] Database has `users` table (id, name, email)
- [ ] REST API skeleton with `/tasks`, `/labels`, `/users` endpoints
- [ ] API returns JSON; all endpoints respond with correct HTTP status codes
- [ ] Typecheck/lint passes

### US-002: Create a task
**Description:** As a user, I want to quickly create a task so I can capture work without friction.

**Acceptance Criteria:**
- [ ] "New Task" button always visible in the header or toolbar
- [ ] Modal/drawer opens with: title (required), description (optional), status, priority, assignee, labels
- [ ] Submitting with empty title shows inline validation error
- [ ] Task appears immediately in the active view without full page reload
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-003: View tasks in Kanban board
**Description:** As a user, I want to see my tasks as cards on a Kanban board so I can understand progress at a glance.

**Acceptance Criteria:**
- [ ] Board has columns: To Do, In Progress, In Review, Done
- [ ] Each card shows: title, priority badge, label chips, assignee avatar
- [ ] Cards are draggable between columns; dropping updates task status via API
- [ ] Empty columns show a subtle placeholder, not blank space
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-004: View tasks in list view
**Description:** As a user, I want a flat list view of all tasks so I can quickly scan and sort by any field.

**Acceptance Criteria:**
- [ ] List displays tasks in a table-like layout: title, status, priority, labels, assignee, updated date
- [ ] Clicking a column header sorts by that field (asc/desc toggle)
- [ ] Clicking a row opens the task detail/edit panel
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-005: Toggle between Kanban and list view
**Description:** As a user, I want to switch between Kanban and list views so I can choose the best view for my current context.

**Acceptance Criteria:**
- [ ] Toggle control (icon buttons: board / list) visible in toolbar
- [ ] Switching view is instant — no loading state needed if data is already fetched
- [ ] Selected view persists in localStorage across page refreshes
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-006: Edit and delete a task
**Description:** As a user, I want to edit or remove a task so I can keep my board accurate.

**Acceptance Criteria:**
- [ ] Clicking a task opens an edit panel/modal pre-filled with current values
- [ ] All fields (title, description, status, priority, assignee, labels) are editable
- [ ] Save updates the task in-place without full reload
- [ ] Delete option shows a confirmation prompt before removing
- [ ] Deleted task disappears from the active view immediately
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-007: Assign priority to a task
**Description:** As a user, I want to set task priority so I know what to work on first.

**Acceptance Criteria:**
- [ ] Priority options: Urgent, High, Medium, Low (default: Medium)
- [ ] Priority shown as a colored badge on cards and in list view (red/orange/blue/gray)
- [ ] Priority is selectable in create and edit forms
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-008: Add and manage labels/tags
**Description:** As a user, I want to tag tasks with labels so I can categorize and filter work by topic.

**Acceptance Criteria:**
- [ ] Labels can be created inline when editing a task (type + press Enter)
- [ ] Labels have a name and a color (auto-assigned from a preset palette)
- [ ] Multiple labels can be added to a single task
- [ ] Labels are shown as small chips on task cards and in list view
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-009: Filter tasks
**Description:** As a user, I want to filter tasks by status, priority, and label so I can focus on a subset of work.

**Acceptance Criteria:**
- [ ] Filter bar above the board/list with dropdowns: Status, Priority, Label
- [ ] Multiple filters can be active simultaneously (AND logic)
- [ ] Active filters are shown as dismissible chips
- [ ] "Clear all filters" resets to unfiltered view
- [ ] Filters persist in URL query params (shareable/bookmarkable)
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-010: Assign a task to a user
**Description:** As a user, I want to assign tasks to myself or others so ownership is clear.

**Acceptance Criteria:**
- [ ] Assignee field in create/edit form shows a dropdown of users
- [ ] Assignee avatar/initials shown on task cards and in list view
- [ ] "Unassigned" is a valid state, shown with a neutral placeholder
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

## Functional Requirements

- FR-1: Tasks must have: id, title, description, status (To Do / In Progress / In Review / Done), priority (Urgent / High / Medium / Low), assignee (nullable user), labels (many-to-many), created_at, updated_at
- FR-2: All task mutations (create, update, delete) go through a REST API; the UI never writes directly to the database
- FR-3: Kanban board must support drag-and-drop to change task status
- FR-4: List view must support column-header sorting
- FR-5: Both views must share the same filter state
- FR-6: Labels are global (not per-project); they are reusable across tasks
- FR-7: View preference (board vs. list) must persist in localStorage
- FR-8: Filters must be reflected in URL query params
- FR-9: All API responses must follow a consistent JSON envelope: `{ data: ..., error: ... }`

## Non-Goals

- No multiple projects or workspaces — single flat task space only
- No sprint planning, velocity charts, or reporting
- No time tracking or estimates
- No subtasks or task dependencies
- No notifications or email alerts
- No rich text / markdown in descriptions (plain text only)
- No file attachments
- No activity/audit log
- No authentication or access control in v1 (single-user assumed)

## Design Considerations

- Minimal color palette: white/light gray background, one accent color, semantic colors for priority only
- Typography-first: task titles should be prominent, metadata secondary
- No sidebars — toolbar at top, content fills the rest
- Modal/drawer for task create/edit rather than a dedicated page
- Card design: title bold at top, metadata row (priority badge, labels, assignee avatar) at bottom
- Empty states should be encouraging, not just blank

## Technical Considerations

- Backend: REST API (Node/Express, Django, or similar — implementer's choice)
- Database: PostgreSQL or SQLite (SQLite fine for solo use, Postgres for team-readiness)
- Frontend: React (or similar SPA framework) with a minimal component library or plain CSS
- Drag-and-drop: use `@dnd-kit/core` or `react-beautiful-dnd` for Kanban
- State management: keep it simple — React Query or SWR for server state, no Redux needed
- API must use proper HTTP verbs: GET (read), POST (create), PATCH (update), DELETE (remove)
- No auth in v1, but structure the user table so auth can be added later

## Success Metrics

- A task can be created in under 3 clicks / keystrokes from any view
- Switching between board and list view takes under 100ms (client-side only)
- Filtering to a label or priority takes 1 interaction
- Zero required fields except task title

## Open Questions

- Should labels be editable/deletable from a dedicated settings page, or only managed inline on tasks?
- Should the assignee list be hardcoded/seeded, or should there be a UI to add users?
- Is drag-and-drop required on mobile, or is mobile a non-goal for v1?
- Should "Done" tasks be hidden by default with an option to show them, to reduce noise?
