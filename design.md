# CivicWatch - Community Issue Reporting Platform

## Overview

CivicWatch is a modern civic engagement platform where citizens can anonymously report local issues such as:

- Garbage dumping
- Traffic violations
- Road accidents
- Fire incidents
- Theft and suspicious activities
- Broken infrastructure
- Water leakage
- Illegal parking
- Public safety concerns

Reports are reviewed by administrators before becoming publicly visible.

The goal is to create a cleaner, safer, and more responsive community.

## Design Philosophy

### Core Principles

- Simple and trustworthy
- Mobile-first
- Fast reporting process
- Anonymous by default
- Clean government-grade interface
- Map-centric experience
- Community-driven transparency

### Visual Style

Modern civic-tech aesthetic.

Inspiration:

- Google Maps
- Notion
- Airbnb
- Gov.uk
- Reddit Community Dashboard

### Name Ideas

- CivicWatch
- PublicEye
- CityAlert
- ReportIt
- Community Pulse
- LocalWatch
- Civic Voice
- IssueTrack

### Tagline

> Empowering communities through anonymous civic reporting.

### Color Palette

- Primary: #2563EB
- Secondary: #0F172A
- Success: #16A34A
- Warning: #F59E0B
- Danger: #DC2626
- Background: #F8FAFC
- Cards: #FFFFFF
- Borders: #E2E8F0
- Text: #1E293B

## Homepage Layout

### Hero Section

Large headline:

Report Local Issues. Improve Your Community.

Subheadline:

Help keep your city safe and clean by reporting issues anonymously.

Buttons:

- Report an Issue
- View Community Reports

Background:

- Animated city illustration or subtle map pattern

### Statistics Section

Display cards:

- Total Reports
- Resolved Issues
- Active Cases
- Cities Covered

Example:

- 12,458 Reports
- 7,210 Resolved
- 1,524 Active
- 42 Communities

### Category Grid

- Garbage
- Theft
- Accident
- Fire
- Traffic Violation
- Road Damage
- Water Leakage
- Illegal Parking

Each category contains icon + report count.

### Recent Reports

Card layout:

- Issue Image
- Category Badge
- Title
- Location
- Date
- Status

Example:

- Illegal Garbage Dumping Near Riverside Park
- Kathmandu
- 2 hours ago
- Status: Active

### Interactive Map

Map showing issue markers.

Marker colors:

- Red = Urgent
- Orange = Under Review
- Green = Resolved

Click marker → Open issue details.

### Community Impact Section

Show:

- Recently solved issues
- Success stories
- Before / after images

## Report Submission Page

### Form Fields

- Issue Category
- Title
- Description
- Location
- Upload Photos
- Upload Video
- Urgency Level
- Anonymous Name (optional)
- Submit Button

### AI Assistance

Optional feature:

Automatically suggest:

- Category
- Severity
- Tags

from uploaded description.

## Issue Detail Page

### Header

- Issue title
- Status badge
- Location
- Submission date
- Views count

### Gallery

- Images
- Videos

### Description

Full report details.

### Timeline

- Report Submitted
- Admin Approved
- Community Updates
- Resolved

### Related Issues

Show nearby reports.

## Admin Dashboard

### Overview

- Total Reports
- Pending Approval
- Resolved Cases
- Rejected Reports

### Report Review Queue

- Approve
- Reject
- Edit
- Flag
- Merge Duplicate

### Moderation Tools

- Spam Detection
- Duplicate Detection
- Profanity Filter
- Image Review
- Location Validation

## User Roles

### Anonymous User

- Create report
- View public reports
- Search reports
- Filter reports

### Moderator

- Review submissions
- Approve reports
- Reject reports
- Manage categories

### Admin

- Full system access
- Analytics
- User management
- Site settings

## Search & Filtering

Filter by:

- Category
- Status
- Date
- Location
- Urgency

Sort by:

- Newest
- Most Viewed
- Most Urgent
- Recently Resolved

## Status Workflow

Submitted

↓

Under Review

↓

Approved

↓

In Progress

↓

Resolved

or

Rejected

## Database Structure

### Report

- id
- title
- description
- category
- location
- latitude
- longitude
- status
- severity
- images
- videos
- created_at
- approved_at
- resolved_at
- admin_notes

### AnonymousReporter

- id
- nickname
- ip_hash
- created_at

### Category

- id
- name
- icon
- color

## Recommended Tech Stack

Frontend:

- Next.js 15
- TypeScript
- TailwindCSS
- Shadcn UI
- Framer Motion

Backend:

- Node.js
- NestJS

Database:

- PostgreSQL

Storage:

- Cloudinary

Maps:

- Mapbox

Authentication:

- Clerk

Deployment:

- VPS + Docker + Nginx

## Premium Future Features

- AI Issue Classification
- Heatmaps
- Government Integration
- Mobile App
- Push Notifications
- SMS Alerts
- Community Voting
- Issue Escalation
- Open Data API
- Analytics Dashboard

## UX Goal

The platform should feel:

- Trustworthy
- Modern
- Fast
- Community-focused
- Government-grade

Users should be able to report an issue in under 30 seconds.

## Additional Recommended Features

Because the platform allows anonymous reports:

1. Location pin on map
2. Photo required for theft/fire/accident reports
3. Duplicate report detection
4. Admin approval before publishing
5. Resolved workflow
6. Report credibility score
7. Nearby issues map
8. Shareable public issue URLs
9. Emergency warning banner for major incidents

## Design System

### Typography

Font style:

- Sans-serif system stack
- Use numeric clarity (tabular numbers) for stats when possible

Type scale:

- Display: 36–44px, 700
- H1: 28–32px, 700
- H2: 22–24px, 700
- H3: 18–20px, 600
- Body: 14–16px, 400–500
- Small: 12–13px, 400–500

Text rules:

- Use short, action-oriented titles for issues
- Prefer sentence case for labels and headings
- Avoid alarmist language (no “crime wave”, “corrupt”, “shame”)

### Spacing and Layout

Spacing scale:

- 4, 8, 12, 16, 20, 24, 32, 40, 48, 64

Container widths:

- Content max width: 1100–1200px
- Map pages: full-bleed map, with overlay panels

Breakpoints:

- Mobile: 0–639
- Tablet: 640–1023
- Desktop: 1024+

### Radius, Shadows, Borders

- Card radius: 12px
- Input radius: 10–12px
- Button radius: 10–12px
- Border: 1px solid #E2E8F0
- Shadow: subtle, low elevation for cards and overlays

### Color Usage Rules

- Primary (#2563EB): primary actions, links, selected states
- Secondary (#0F172A): headers, high-emphasis text
- Success (#16A34A): resolved status and positive signals
- Warning (#F59E0B): under review, attention-required but not urgent
- Danger (#DC2626): urgent incidents and emergency banners
- Background (#F8FAFC): app background
- Cards (#FFFFFF): surfaces

Contrast and emphasis:

- Keep status colors primarily on badges and icons, not full-card backgrounds
- Use neutral surfaces for trustworthiness

## Core UI Patterns

### App Shell

Navigation:

- Top bar with logo, search, and primary action (Report)
- Map/list toggle on report browsing pages
- Persistent filters as a collapsible panel on mobile

Page structure:

- Homepage: marketing + community snapshots + map preview
- Browse: map + list, filters, search
- Report: guided form
- Issue: details + timeline + related issues
- Admin: dashboard + queue + tools

### Cards

Issue card layout:

- Thumbnail (optional, but prefer when available)
- Category badge + status badge
- Title (1–2 lines)
- Location (short label) + relative time
- Severity indicator (icon or small label)

Card behavior:

- Click opens issue detail
- Hover elevates slightly on desktop
- Maintain consistent height in grids

### Badges

Category badge:

- Filled or subtle tinted background with icon
- Should not overpower status badge

Status badge (default set):

- Submitted (private/admin-only): neutral
- Under Review: warning
- Approved: primary/neutral
- In Progress: primary
- Resolved: success
- Rejected (admin-only): neutral/dim

Severity badge:

- Low: neutral
- Medium: primary
- High: danger

### Buttons

Button hierarchy:

- Primary: “Report an Issue”, “Submit”, “Approve”
- Secondary: “View reports”, “Save draft”, “Request info”
- Destructive: “Reject”, “Remove media”

Loading behavior:

- Disable button while submitting
- Replace label with spinner and keep width stable

### Forms

Form design:

- One question per block (label, helper, input)
- Use helper text for privacy reassurance
- Show inline validation; avoid modal error walls

Location picker:

- Search address or place
- Drop a pin with draggable marker
- Confirm location with a “Use this location” action

Media upload:

- Mobile-first capture (camera + gallery)
- Thumbnail previews with remove action
- Enforce photo requirements for specified categories before submit

## Map Experience

### Map Defaults

Map goal:

- Browse and understand the community’s current issues quickly
- Encourage action without feeling like a complaint wall

Default view:

- Start at user’s last-selected area or city-level bounding box
- Provide “Use my location” as optional, not required

### Marker System

Marker colors:

- Urgent: Danger (#DC2626)
- Under Review: Warning (#F59E0B)
- Resolved: Success (#16A34A)

Marker states:

- Default: small dot/pin
- Selected: larger with outline and slight bounce
- Clustered: cluster bubble with count (neutral background + primary count)

Marker rules:

- Only show resolved markers at higher zoom levels or when “Show resolved” is enabled
- De-duplicate markers in dense areas using clustering

### Map + List Interaction

Selection sync:

- Selecting a marker highlights the matching list card
- Selecting a list card highlights the marker and centers map

Mobile behavior:

- Bottom sheet for list view
- Bottom sheet snap points: 25%, 60%, 90%

Issue preview:

- Marker tap opens a small preview (title, status, time, quick actions)
- “Open details” is the primary action from preview

## Issue Detail UX

### Timeline Specification

Timeline events (minimum):

- Submitted
- Under Review
- Approved
- In Progress
- Resolved

Optional events:

- Requested more info
- Merged into another report
- Media removed (moderation)

Each event includes:

- Timestamp
- Actor type (System / Moderator / Admin)
- Short message

### Related Issues

Related list logic:

- Nearby by distance first, then same category
- Exclude merged duplicates
- Show “Possible duplicates” section when user is viewing newly submitted report

## Admin Experience

### Admin Dashboard Layout

Primary widgets:

- Pending approval count
- SLA-style indicator (e.g., “Avg review time”)
- Report volume trend (7 days)
- Resolution rate

Secondary widgets:

- Top categories
- Heatmap preview
- Most reported locations (by area)

### Review Queue Table

Core columns:

- Created time
- Category
- Title
- Location (short)
- Severity
- Evidence (photo/video icons)
- Risk flags (spam/profanity/duplicate)
- Actions

Row states:

- Unseen: subtle highlight
- Flagged: warning tint on left border
- Duplicate candidate: “Possible duplicate” chip
- Missing required media: blocked state with guidance

Queue actions:

- Approve (sets status to Approved)
- Reject (requires reason)
- Edit (title/description/category/location)
- Flag (spam, harassment, sensitive content, false report)
- Merge duplicate (choose canonical report)

Bulk actions:

- Multi-select rows for approve/reject/flag
- Require confirmation for destructive or bulk actions

### Moderation Modals

Reject modal:

- Reason dropdown + optional notes
- Optional action: “Request more info” instead of rejecting

Merge modal:

- Show similarity reasons (distance, text similarity, same media hash)
- Select canonical report
- Auto-add timeline event “Merged into …”

Image review:

- Quick zoom
- Blur sensitive content toggle (admin-side)
- Remove media with reason

## Credibility and Trust Signals

### Credibility Score (Public-Facing, Soft Signal)

Goal:

- Encourage higher-quality reporting without exposing private data

Signals (examples):

- Has photo/video evidence
- Location precision confirmed (pin adjusted)
- Multiple independent reports nearby
- Not flagged by moderation tools

Presentation:

- Simple 3-level indicator: Low / Medium / High
- Show as “Verification level”, not “Truth score”

### Privacy Messaging

Always reinforce:

- Reports are anonymous by default
- Personal information should not be included in descriptions
- Moderators review reports before they are public

## Empty, Loading, and Error States

Loading:

- Skeleton cards for lists
- Map shows subtle loading indicator without blocking interactions

Empty:

- “No reports found” with suggestions (adjust filters, expand radius)
- Encourage positive action: “Be the first to report an issue in this area”

Errors:

- Inline field errors on forms
- Non-blocking toast for transient errors
- Dedicated error panel for map failures with retry

## Accessibility and Safety

Accessibility:

- Keyboard navigable lists, dialogs, and forms
- Focus-visible outlines on interactive elements
- Do not rely on color alone for status; include text labels

Content safety:

- Profanity and personally identifying content detection
- “Sensitive content” handling for images
- Clear community guidelines link on report form

## Copy Guidelines

Voice:

- Civic, calm, and action-oriented
- Avoid shame/anger framing

Microcopy examples:

- “Thanks for helping your community.”
- “Your report will be reviewed before it appears publicly.”
- “Add a photo to improve verification.”
