# PRD: Staff Salary Manager

## Introduction

A minimalist internal web app for HR teams to manage staff salaries. Multiple admins can view, add, edit, and remove staff records. No authentication required — designed for trusted internal networks.

## Goals

- Provide a single, clean table of all staff and their salaries
- Allow HR admins to add, edit, and delete staff records
- Support inline or modal editing for quick updates
- No unnecessary complexity — just the data that matters

## User Stories

### US-001: View staff salary table
**Description:** As an HR admin, I want to see all staff and their salaries in one table so I can quickly review the team's compensation.

**Acceptance Criteria:**
- [ ] Table displays: Name, Job Title, Department, Salary, Currency, Start Date
- [ ] Table is sortable by any column
- [ ] Empty state shown when no staff exist
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-002: Add a new staff member
**Description:** As an HR admin, I want to add a new staff member so their salary is tracked.

**Acceptance Criteria:**
- [ ] "Add Staff" button opens a form (modal or inline row)
- [ ] Required fields: Name, Salary
- [ ] Optional fields: Job Title, Department, Currency (default USD), Start Date
- [ ] Submitting saves the record and updates the table immediately
- [ ] Validation: Name must not be empty, Salary must be a positive number
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-003: Edit a staff member's record
**Description:** As an HR admin, I want to edit a staff member's details so I can keep records accurate.

**Acceptance Criteria:**
- [ ] Each row has an Edit action (button or icon)
- [ ] Opens the same form pre-filled with current values
- [ ] Saving updates the record and reflects immediately in the table
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-004: Delete a staff member
**Description:** As an HR admin, I want to remove a staff member so the list stays current.

**Acceptance Criteria:**
- [ ] Each row has a Delete action
- [ ] Clicking Delete shows a confirmation prompt before deleting
- [ ] Record is removed from the table after confirmation
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-005: Search and filter staff
**Description:** As an HR admin, I want to quickly find a staff member by name or department.

**Acceptance Criteria:**
- [ ] Text search field filters rows by name in real time
- [ ] Department dropdown filters rows by department
- [ ] Filters can be combined
- [ ] Clearing filters restores the full list
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-006: Summary footer
**Description:** As an HR admin, I want to see total and average salary at a glance.

**Acceptance Criteria:**
- [ ] Footer row below the table shows: total staff count, total salary, average salary
- [ ] Values update when filters are active (reflects visible rows only)
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

## Functional Requirements

- FR-1: Display all staff in a sortable table with columns: Name, Job Title, Department, Salary, Currency, Start Date, Actions
- FR-2: "Add Staff" button opens a form; required fields are Name and Salary
- FR-3: Salary must be stored as a number; Currency stored as a string (e.g. "USD")
- FR-4: Edit action opens the add form pre-filled with the selected staff member's data
- FR-5: Delete action requires confirmation before removing the record
- FR-6: Real-time text search filters table rows by staff name
- FR-7: Department dropdown filters rows; populated dynamically from existing departments
- FR-8: Footer displays total count, total salary, and average salary for visible rows
- FR-9: All data persisted server-side (database); no data loss on page refresh

## Non-Goals

- No authentication or user accounts
- No salary history or audit log
- No payroll processing or payment integration
- No file import/export (CSV, Excel, etc.)
- No charts or dashboards
- No notifications or alerts
- No role-based permissions

## Design Considerations

- Minimalist aesthetic: clean table, neutral colors, minimal chrome
- Single-page layout — no multi-page navigation
- Mobile-friendly is a nice-to-have, not required
- Actions (Edit/Delete) shown as icon buttons at the end of each row

## Technical Considerations

- Stack should match the existing project (React frontend, Node/Express backend, existing DB)
- Salary stored as a decimal/float; currency as a VARCHAR
- Department filter options derived from existing staff records (no separate departments table)
- No pagination needed unless staff count exceeds 500 (out of scope)

## Success Metrics

- An HR admin can add a new staff member in under 30 seconds
- All salary records visible on a single screen without scrolling (for teams up to ~50 staff)
- Zero data loss on page refresh

## Open Questions

- Should salary be displayed with formatting (e.g. $120,000 vs 120000)?
- Is multi-currency support needed, or is a single currency per record sufficient?
- Should "Start Date" refer to company start date or the date salary was set?
