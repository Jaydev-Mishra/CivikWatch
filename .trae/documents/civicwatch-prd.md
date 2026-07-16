## 1. Product Overview
CivicWatch is an anonymous civic issue reporting platform that helps communities surface local problems and coordinate action through moderators, admins, and trusted stakeholders.
The product prioritizes trust, speed, and map-first discovery over “complaint board” vibes.

## 2. Core Features

### 2.1 User Roles
| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Anonymous Reporter | No registration | Create reports, browse public reports, search and filter, view issue details |
| Moderator | Admin-invited account | Review submissions, approve/reject, edit reports, flag content, merge duplicates |
| Admin | Admin-invited account | Full system access, analytics, user management, categories, settings |

### 2.2 Feature Module
1. **Home**: hero, civic stats, categories, recent reports, map preview, community impact
2. **Browse (Map + List)**: interactive map, list view, filters, search, sort, issue preview
3. **Report Issue**: guided form, location pin, evidence upload, validation, submit
4. **Issue Detail**: gallery, description, status/timeline, related issues, shareable URL
5. **Admin Dashboard**: KPIs, review queue, moderation tools, settings

### 2.3 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Home | Hero | Prominent headline, 2 CTAs: “Report an issue” and “View community reports” |
| Home | Stats cards | Total reports, resolved, active, communities covered (real-time or daily cached) |
| Home | Category grid | Category icon + count; click filters browse view |
| Home | Recent reports | Card grid, status + category badges, relative time, quick location label |
| Home | Map preview | Read-only preview with markers; click navigates to browse map |
| Browse | Map | Marker colors by status, clustering, marker selection sync with list |
| Browse | List | Paginated/infinite list, cards, sort options, quick filters |
| Browse | Filters | Category, status, date range, urgency, location radius |
| Browse | Search | Full-text search on title/description/location label |
| Report | Category selection | Category selector with short descriptions and examples |
| Report | Title/description | Inline validation, privacy reminder microcopy |
| Report | Location picker | Search + draggable pin + “Use this location” confirmation |
| Report | Media upload | Photos/videos preview, removal, enforce required photo for certain categories |
| Report | Submit | Fast submit, disable while submitting, success state with share link |
| Issue Detail | Header | Title, status badge, location label, created time, view count |
| Issue Detail | Gallery | Photo/video carousel/grid with safe loading |
| Issue Detail | Timeline | Submitted → Under Review → Approved → In Progress → Resolved |
| Issue Detail | Related issues | Nearby issues, same-category issues, possible duplicates |
| Admin | Dashboard | Pending approvals, avg review time, trends, resolution rate |
| Admin | Review queue | Table with flags (spam/profanity/duplicate), evidence icons, actions |
| Admin | Moderation modals | Approve/reject/edit/flag/merge with reasons and timeline events |
| Admin | Categories | CRUD categories, icon/color selection, ordering |
| Admin | Users | Invite moderators/admins, roles, deactivate |

## 3. Core Process

### 3.1 Anonymous Reporting Flow
- User opens “Report issue”
- Selects category, writes title/description
- Pins location on map and attaches evidence if required
- Submits report
- Report is created as “Submitted” and is not public until approved
- User receives share link for tracking (public once approved; private tracking optional for later)

```mermaid
flowchart TD
  A["Open report form"] --> B["Choose category"]
  B --> C["Add title and description"]
  C --> D["Pin location on map"]
  D --> E["Upload evidence (if required)"]
  E --> F["Submit report"]
  F --> G["Status: Submitted (private)"]
  G --> H["Moderator review"]
  H --> I["Approve"]
  H --> J["Reject"]
  I --> K["Status: Approved (public)"]
  K --> L["In progress updates"]
  L --> M["Resolved"]
```

### 3.2 Moderation Flow
- Moderator views the queue ordered by urgency and age
- Checks for spam/profanity, missing evidence, and possible duplicates
- Edits metadata (category/severity/location) if needed
- Approves to publish or rejects with reason, optionally requests more info
- Merges duplicates into a canonical report and leaves a timeline event

```mermaid
flowchart TD
  A["Open review queue"] --> B["Open report details"]
  B --> C["Run checks: spam/profanity/duplicate/location/media"]
  C --> D["Edit metadata (optional)"]
  D --> E["Decision"]
  E --> F["Approve and publish"]
  E --> G["Reject with reason"]
  E --> H["Merge duplicate"]
  F --> I["Public listing + map marker visible"]
  H --> J["Canonical report updated + timeline event"]
```

## 4. User Interface Design

### 4.1 Design Style
- Overall: modern civic-tech, calm and trustworthy
- Primary color: #2563EB (actions, links, selection)
- Surfaces: #F8FAFC background with white cards
- Status colors: #16A34A success, #F59E0B warning, #DC2626 danger
- Layout: card-based UI with map-first browse experience
- Motion: subtle (hover elevation, list reveal, marker selection emphasis)
- Typography: sans-serif system stack; prioritize readability

### 4.2 Page Design Overview
| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Home | Hero | Large civic headline, 2 CTAs, subtle map pattern background |
| Home | Stats | 4 compact KPI cards with tabular number styling |
| Browse | Map | Full-bleed map with overlay panel, marker clustering, selection highlight |
| Browse | Filters | Collapsible filter panel; chips for active filters; reset control |
| Report | Form blocks | One question per block, helper text for privacy + evidence requirements |
| Issue | Timeline | Vertical timeline with clear status labels (not color-only) |
| Admin | Queue | Dense table with row states (unseen/flagged/duplicate/missing evidence) |

### 4.3 Responsiveness
- Mobile-first reporting flow; camera capture emphasized
- Browse page uses map + bottom-sheet list on mobile
- Desktop browse uses split view: map + list panel

## 5. Success Metrics (MVP)
- Median report submission time under 30 seconds (excluding media upload)
- Review queue median time-to-approve under an agreed operational SLA
- High ratio of approved reports with evidence for relevant categories
- Reduction of duplicate reports through suggestions and merge tools
