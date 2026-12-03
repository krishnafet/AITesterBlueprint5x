# Build a Local-First Job Tracker

Create a local-first Job Tracker as a single-page React application scaffolded with Vite. All data must persist in the browser using IndexedDB (use the `idb` library). No backend or authentication is needed.

The app will be used by me and shared with colleagues. Each person runs their own copy, and their data stays private in their own browser. Do not hardcode any personal data (names, resumes, companies, currency) in the source code.

---

## 1. Data Model

Each job card stores:

| Field | Type | Rules |
|---|---|---|
| `id` | UUID | Auto-generated |
| Company name | text | Required |
| Job title / role | text | Required |
| Job URL | URL, clickable | Any portal (LinkedIn, Naukri, company site). Allow only `http` / `https` |
| Source | dropdown | LinkedIn, Naukri, Referral, Company site, Recruiter, Other |
| Resume used | text / dropdown | Suggests previously used names, e.g. `QA_Lead_Resume`, `Senior_Test_Engineer_v2` |
| Date applied | date, editable | Empty in Wishlist. Auto-set when the card first moves to Applied, or when created in any later column except Ghosted / Withdrawn and Rejected |
| Location / work mode | text + dropdown | Remote, Hybrid, Onsite |
| Salary range | text, optional | e.g. "₹25-30 LPA" or "$150-180K" |
| Priority | dropdown | High, Medium (default), Low |
| Next action + due date | text + date | e.g. "Email recruiter" |
| Contact | name, email/phone, optional | Recruiter or referrer |
| Job description | textarea, optional | Pasted copy, because postings get removed |
| Interview rounds | list | Round name, date, result, questions asked |
| Notes | textarea, optional | |
| Status | enum | Maps to Kanban column |
| Status history | list | Status + timestamp for every move |
| `createdAt`, `updatedAt` | timestamp | Auto-set |

## 2. Kanban Columns (drag-and-drop)

1. **Wishlist**: saved jobs not yet applied to
2. **Applied**: application submitted
3. **Follow-up**: followed up with recruiter / referral
4. **Interview**: currently in interview rounds
5. **Offer**: received an offer
6. **Rejected**: got a rejection
7. **Ghosted / Withdrawn**: no response, or I dropped out

## 3. Core Features

- Drag-and-drop cards between columns
- "Move to" menu on each card, so moves work without dragging (keyboard and tablet friendly)
- Add a job via modal / slide-over form
- Edit a card via modal
- Delete with confirmation, plus a short "Undo" option
- Card shows company, role, resume tag, priority, source, job link, and "days since applied" (or "days since saved" when there is no applied date)
- Column headers show card counts
- Search by company or role; filter by priority, source, resume, and overdue actions
- Sort cards within a column by date, priority, or next due date
- All create, update, and delete operations persist instantly to IndexedDB
- Duplicate warning when the same job URL, or the same company + role, already exists
- Highlight overdue and due-today actions; suggest a follow-up if a card stays in Applied for 7 days (number configurable)

## 4. Insights Panel

- Total applications, and applications per week
- Response rate, interview rate, and offer rate (calculated from status history)
- Results by resume version and by source, to show what works best
- Show "not enough data" instead of misleading percentages when there are no applications

## 5. Sharing with Colleagues

- **First-run setup:** ask for display name (optional), default currency, and follow-up reminder days. All editable in Settings
- **Empty state:** short getting-started guide and a "Load sample data" button using fictional companies, with a one-click removal of sample records only
- **Share selected jobs:** export chosen cards as a JSON file a colleague can import
  - Include only company, role, job URL, source, location, and job description by default
  - Exclude salary, notes, contacts, resume name, interview details, and history unless I tick them
  - Show a preview before exporting
  - Imported shared jobs get new IDs and land in Wishlist
- **README.md:** prerequisites (Node.js version), install and run commands, how to back up, restore, and update, and common problems
- **Fixed port:** set the same port for `server` and `preview` in `vite.config`, with `strictPort: true`. IndexedDB data is tied to the address, so a changed port makes the data appear missing
- **Optional hosting:** the build should also work as a static site (e.g. GitHub Pages) with a configurable base path. Each visitor's data still stays in their own browser. Moving from localhost to a hosted address needs export and import

## 6. Backup and Data Safety

- Export all data and settings as JSON
- Import a full backup with two modes: **Merge** (match by `id`, keep the newer `updatedAt`) or **Replace all** (ask for confirmation and download a backup first)
- Validate imported files; reject invalid ones without changing existing data
- Treat imported text as plain text and block unsafe link types such as `javascript:`
- Export to CSV for Excel / Google Sheets, protected against formula injection
- Remind me if there has been no backup in 7 days
- Request persistent storage with `navigator.storage.persist()`
- Version the database schema and export format so future updates do not lose data

## 7. Tech Stack and Constraints

- React 18+ with functional components and hooks
- Vite for build tooling
- Tailwind CSS (clean, minimal UI)
- `idb` for the IndexedDB wrapper
- `@dnd-kit/core` with `@dnd-kit/sortable` for drag-and-drop. Do not use `react-beautiful-dnd`, which is deprecated
- No external database, API calls, analytics, or tracking. Bundle fonts and icons locally
- Responsive layout (laptop + tablet)
- Keep database logic in its own module, separate from UI components

## 8. UI/UX Notes

- Clean, professional look, Linear or Trello-minimal
- Columns scroll independently; the board scrolls horizontally on smaller screens
- Subtle color coding or left-border accent per status
- Validate required fields before saving, with clear inline messages
- Light / dark mode toggle, remembered between visits
- Accessible: visible focus, labelled inputs, good contrast, and no meaning shown by color alone

## 9. Testing and Quality

- Unit tests with Vitest for date logic, insights, import / merge, and validation
- End-to-end tests with Playwright for add, edit, move, delete, search, and export / import
- Add stable `data-testid` attributes to interactive elements
- Provide `npm run test` and `npm run test:e2e`

## 10. Acceptance Criteria

- [ ] Data survives page refresh and browser restart
- [ ] A card created in Wishlist has no applied date until it moves to Applied
- [ ] Moving a card updates its status history, and later moves do not overwrite the applied date
- [ ] Export, clear data, then import restores everything
- [ ] A shared export contains no private fields unless selected
- [ ] An invalid import file leaves existing data unchanged
- [ ] The board stays usable with 500 cards
- [ ] A colleague can set up the app using only the README

## 11. Build Order

Build in phases. After each phase, make sure the app runs and the tests for the features built so far pass. Then summarize what was done and wait for my approval before starting the next phase.

1. **Foundation:** project setup, data model, IndexedDB, add / edit / delete, board, drag-and-drop, "Move to" menu, test setup
2. **Safety:** validation, JSON export / import, schema versioning, persistent storage, backup reminder
3. **Productivity:** search, filters, sorting, reminders, duplicate warning
4. **Sharing:** first-run setup and Settings, sample data, selective share, README
5. **Extras:** insights panel, CSV export, dark mode, optional hosting

## Out of Scope

Login, cloud sync, real-time collaboration, automatic scraping of job sites, and email or push notifications.

---

**Start with Phase 1 only.**
