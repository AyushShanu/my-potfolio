# Portfolio Upgrade Implementation Plan

## Audit Summary

### Hardcoded Portfolio Data Locations

| File | Data |
|------|------|
| `components/sections/hero-section.tsx:57-68` | Name, tagline, bio |
| `components/sections/about-section.tsx:17-38` | Stats, code snippet (name, role, skills), bio paragraphs, core expertise tags |
| `components/sections/projects-section.tsx:32-80` | 4 projects with full details |
| `components/sections/ExperienceSection.tsx:7-81` | 3 experiences with achievements, technologies |
| `components/sections/ExperienceSection.tsx:83-116` | Skill categories with proficiency levels |
| `components/sections/ExperienceSection.tsx:351-356` | Quick stats |
| `components/sections/contact-section.tsx:10-47` | Contact methods, social links |
| `components/layout/header.tsx:11-17` | Nav items |
| `app/layout.tsx:12-15` | Metadata title/description |
| `app/page.tsx:13-17` | Section order |

### Existing Supabase/Resend/AI Functionality

| File | Status |
|------|--------|
| `lib/supabase.ts` | Client initialized, ready |
| `app/api/contact/route.ts` | Inserts to `message` table - **not wired to UI** |
| `app/api/send-email/route.ts` | Sends via Resend - **not wired to UI** |
| **AI functionality** | **None exists** |

---

## Recommended Architecture

```
lib/
├── portfolio-data.ts       # Centralized profile data + types
├── supabase.ts             # Existing client
├── ai/
│   ├── extract-resume.ts   # OpenAI/Anthropic resume parsing
│   └── detect-changes.ts   # Diff logic: resume vs portfolio
app/api/
├── profile/
│   ├── route.ts            # GET/PUT profile (Supabase)
│   └── resume/
│       ├── upload/route.ts # Resume upload → parse → extract
│       ├── diff/route.ts   # Compare extracted → current profile
│       └── approve/route.ts # Apply approved changes
components/
├── sections/               # All now import from portfolio-data.ts
└── admin/                  # New: approve/reject UI (protected route)
```

---

## Implementation Order

## Implementation Order

### Step 1: Centralize Data (Week 1) ✅ **COMPLETED**
- Created `lib/portfolio-data.ts` with typed profile schema (ProfileData, Experience, Project, Skill, SkillCategory, Stat, ContactMethod, SocialLink, NavItem types)
- Updated all 5 section components + header + layout to import from centralized data:
  - `components/sections/hero-section.tsx` → uses `profile.tagline`, `profile.bio`
  - `components/sections/about-section.tsx` → uses `profile.stats`, `profile.aboutBio`, `profile.coreExpertise`, `profile.coreSkills`, `profile.name`, `profile.role`, `profile.experience`, `profile.specialization`, `profile.currentFocus`
  - `components/sections/projects-section.tsx` → uses `profile.projects`
  - `components/sections/ExperienceSection.tsx` → uses `profile.experiences`, `profile.skillCategories`, `profile.quickStats`
  - `components/sections/contact-section.tsx` → uses `profile.contactMethods`, `profile.socialLinks` (with icon mapping)
  - `components/layout/header.tsx` → uses `profile.navItems`
  - `app/layout.tsx` → uses `profile.metadata.title`, `profile.metadata.description`
- Fixed build-time issues in API routes (handled missing env vars during static generation for `/api/contact` and `/api/send-email`)
- Fixed ESLint error in contact-section.tsx (unescaped apostrophes)
- **Verified**: `npm run build` passes, `npm run lint` passes, UI unchanged

### Step 2: Profile API (Week 1) ✅ **COMPLETED**
- Created `app/api/profile/route.ts` with GET (fetch) and PUT (upsert) endpoints
- Created `supabase/profile-table.sql` with profile table schema + RLS policies
- Created `scripts/seed-profile.ts` to populate default profile data
- Added `npm run seed` script to package.json
- Created `hooks/use-profile-data.ts` for client-side fetching/updating
- Sections still use local `lib/portfolio-data.ts` as fallback (static generation compatible)
- API ready for dynamic fetching when needed
- **Verified**: `npm run build` passes, `npm run lint` passes

### Step 3: Resume Upload & AI Extraction (Week 2) ✅ **COMPLETED**
- Created `app/api/profile/resume/upload/route.ts` - PDF upload, parsing, and AI extraction endpoint
- Used `unpdf` for PDF text extraction (compatible with Next.js 13)
- Integrated **OpenRouter** (OpenAI-compatible API) for structured profile extraction using `anthropic/claude-3.5-sonnet` model
- Returns extracted profile JSON matching the full ProfileData schema
- Stores extraction results in `resume_uploads` table with status tracking
- Created `supabase/resume-uploads-table.sql` with schema + RLS policies
- **Verified**: `npm run build` passes, `npm run lint` passes

### Step 4: Change Detection (Week 2) ✅ **COMPLETED**
- Created `app/api/profile/resume/diff/route.ts` with POST (generate diff) and GET (fetch diff) endpoints
- Implements deep diff logic comparing extracted resume data vs current profile
- Returns structured diff with path, type (added/changed/removed), old/new values
- Stores diff in `resume_uploads` table and updates status to `reviewed`
- Handles arrays and nested objects with index-based comparison
- Excludes navItems and metadata from comparison
- **Verified**: `npm run build` passes, `npm run lint` passes

### Step 5: Approve/Reject UI (Week 3) ✅ **COMPLETED**
- Created `app/admin/profile/page.tsx` - Protected admin route with password auth
- Built diff review UI with tabs (All/Added/Changed/Removed), per-field approve/reject toggles
- Created `app/api/profile/resume/approve/route.ts` - Applies approved changes to profile
- Updates Supabase profile on approval, sets resume_uploads status to "applied"
- **Verified**: `npm run build` passes, `npm run lint` passes

### Step 6: AI Portfolio Assistant (Week 3-4)
- Create chat interface component
- Build `/api/assistant/chat/route.ts` with profile context
- Use RAG or system prompt with current profile data

### Step 7: Redesign (Week 4+)
- UI/UX overhaul using centralized data
- New sections, animations, 3D elements

---

## Environment Variables Needed

```env
# Existing (check they're set in Netlify)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
RESEND_API_KEY=

# New for AI features
OPENAI_API_KEY=          # or ANTHROPIC_API_KEY
```

---

## Database Schema (Supabase)

```sql
-- Profile table
create table profile (
  id uuid primary key default gen_random_uuid(),
  data jsonb not null,
  updated_at timestamp with time zone default now()
);

-- Messages table (already exists per contact API)
-- Resume uploads table
create table resume_uploads (
  id uuid primary key default gen_random_uuid(),
  file_path text not null,
  extracted_data jsonb,
  diff jsonb,
  status text default 'pending', -- pending, reviewed, applied
  created_at timestamp with time zone default now()
);
```

---

## Notes

- Keep all sections as client components (`"use client"`)
- Use existing animation stack (framer-motion, lenis, gsap)
- Reuse shadcn/ui components, don't add new UI libraries
- Don't bump @react-three/fiber to v9 (requires React 19)
- Netlify requires `images.unoptimized: true` in next.config.js

---

## Completed Steps Log

### Step 1: Centralize Data ✅ (2026-08-15)
**Files Created:**
- `lib/portfolio-data.ts` - Complete typed profile schema + data

**Files Modified:**
- `components/sections/hero-section.tsx`
- `components/sections/about-section.tsx`  
- `components/sections/projects-section.tsx`
- `components/sections/ExperienceSection.tsx`
- `components/sections/contact-section.tsx`
- `components/layout/header.tsx`
- `app/layout.tsx`
- `app/api/contact/route.ts` (build fix)
- `app/api/send-email/route.ts` (build fix)

**Verification:**
- `npm run build` ✅
- `npm run lint` ✅
- UI visually unchanged ✅

### Step 2: Profile API ✅ (2026-08-15)
**Files Created:**
- `app/api/profile/route.ts` - GET/PUT endpoints for profile CRUD
- `supabase/profile-table.sql` - Profile table schema with RLS
- `scripts/seed-profile.ts` - Seed script for default profile data
- `hooks/use-profile-data.ts` - Client hook for fetching/updating profile

**Files Modified:**
- `package.json` - Added `seed` script and `tsx` dev dependency

**Verification:**
- `npm run build` ✅
- `npm run lint` ✅
- API endpoints created and type-safe

### Step 3: Resume Upload & AI Extraction ✅ (2026-08-15)
**Files Created:**
- `app/api/profile/resume/upload/route.ts` - PDF upload, parse, extract endpoint
- `supabase/resume-uploads-table.sql` - Resume uploads table with RLS

**Dependencies Added:**
- `unpdf` - PDF text extraction
- `@anthropic-ai/sdk` - Anthropic Claude API

**Features:**
- Accepts PDF file upload via multipart/form-data
- Extracts text using unpdf
- Sends to Anthropic Claude with structured prompt for profile extraction
- Returns complete ProfileData JSON matching schema
- Stores extraction in Supabase with status tracking (pending/reviewed/applied)

**Verification:**
- `npm run build` ✅
- `npm run lint` ✅

### Step 4: Change Detection ✅ (2026-08-17)
**Files Created:**
- `app/api/profile/resume/diff/route.ts` - Diff generation and retrieval endpoint

**Features:**
- POST: Generate diff between extracted resume data and current profile
- GET: Retrieve stored diff by uploadId
- Deep comparison handling nested objects and arrays
- Structured output: path, type (added/changed/removed), oldValue, newValue
- Summary counts for added/changed/removed
- Updates resume_uploads with diff and status: "reviewed"
- Excludes navItems and metadata from comparison

**Verification:**
- `npm run build` ✅
- `npm run lint` ✅

### Step 5: Approve/Reject UI ✅ (2026-08-17)
**Files Created:**
- `app/admin/profile/page.tsx` - Protected admin route with password auth, diff review UI
- `app/api/profile/resume/approve/route.ts` - Apply approved changes endpoint

**Features:**
- Password-protected admin route at `/admin/profile?uploadId=...`
- Tabbed diff view (All/Added/Changed/Removed) with summary stats
- Per-field approve/reject toggles with visual indicators
- Side-by-side comparison of current vs extracted values
- One-click "Apply Changes" updates Supabase profile
- Updates resume_uploads status to "applied"
- Responsive design using shadcn/ui components

**Verification:**
- `npm run build` ✅
- `npm run lint` ✅

(End of file)
