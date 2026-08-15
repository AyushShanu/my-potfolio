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

### Step 1: Centralize Data (Week 1)
- Create `lib/portfolio-data.ts` with typed profile schema
- Update all 5 section components + header + layout + page to import from it
- Verify build passes, UI unchanged

### Step 2: Profile API (Week 1)
- Create `app/api/profile/route.ts` (GET/PUT)
- Add `profile` table to Supabase
- Migrate centralized data to Supabase
- Update sections to fetch from API (SSR) or keep static with revalidation

### Step 3: Resume Upload & AI Extraction (Week 2)
- Create `app/api/profile/resume/upload/route.ts`
- Add PDF parsing (pdf-parse or similar)
- Integrate OpenAI/Anthropic for structured extraction
- Return extracted profile JSON

### Step 4: Change Detection (Week 2)
- Create `app/api/profile/resume/diff/route.ts`
- Implement diff logic: compare extracted vs current profile
- Return structured diff (added/changed/removed fields)

### Step 5: Approve/Reject UI (Week 3)
- Create protected admin route (`/admin/profile`)
- Build diff review UI with approve/reject per field
- Create `app/api/profile/resume/approve/route.ts` to apply changes
- Update Supabase profile on approval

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