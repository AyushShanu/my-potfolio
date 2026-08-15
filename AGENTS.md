# AGENTS.md

Single-page portfolio (Next.js 13.5 App Router, React 18, TypeScript, Tailwind 3.3, shadcn/ui, three.js). Deployed to Netlify.

## Commands

- `npm run dev` — dev server
- `npm run build` — `next build --debug`; ESLint is skipped during build (`eslint.ignoreDuringBuilds` in next.config.js)
- `npm run lint` — `next lint`
- No test framework. Typecheck with `npx tsc --noEmit`

## Architecture

- The whole site is one route: `app/page.tsx` renders sections in order (Hero, About, Projects, Experience, Contact). Sections live in `components/sections/`.
- Only `app/layout.tsx` and `app/page.tsx` are server components. Every section, layout component, provider, and 3D component is a client component with `"use client"` — keep that pattern.
- `app/layout.tsx` wires app-wide behavior: `ThemeProvider` (next-themes, class-based dark mode), `LenisProvider` (smooth scroll), `CustomCursor`, and a `bg-noise` overlay div. Don't remove these; `<html suppressHydrationWarning>` is required for next-themes.
- Nav anchors are `#hero`, `#about`, `#projects`, `#experience`, `#contact`; `components/layout/header.tsx` scrolls via `scrollIntoView`. Adding a section means adding it to both `app/page.tsx` and the header's `navItems`.
- Path alias `@/*` maps to repo root (e.g. `@/components/...`, `@/lib/utils`).
- Custom CSS in `app/globals.css` (not Tailwind utilities): `section-padding`, `section-heading`, `text-gradient-blue|purple|green`, `bg-noise`, `canvas-container`.

## Conventions

- All `components/ui/*` files are generated shadcn/ui components — reuse them; do not install new UI libraries. Use `lucide-react` for icons.
- 3D code in `components/3d/` uses `@react-three/fiber` v8 + `@react-three/drei` + `@react-spring/three` (pinned to React 18 versions). Do not bump to r3f v9, which requires React 19.
- Animation stack already installed: framer-motion, lenis, gsap, motion. Reuse these; don't add another animation lib.
- See `.bolt/prompt` for template conventions: production-grade designs, add `"use client"` whenever a component uses hooks, avoid server/client attribute-mismatch warnings, use shadcn + lucide rather than new packages.

## Gotchas

- `package.json` has a self-referencing `"nextjs": "file:"` dependency and a pinned `@next/swc-wasm-nodejs` — leftovers of the bolt template. Leave them alone.
- `tsconfig.json` explicitly includes `components/3d/morphing-blob.tsx` in addition to the glob — keep it.
- Contact: `app/api/contact/route.ts` (Supabase insert into `message` table) and `app/api/send-email/route.ts` (Resend) exist but are NOT called by any UI — the contact section is static cards + a resume download. Requires env vars `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `RESEND_API_KEY`; there is no `.env.example`. Wiring the form up is a known open task.
- Netlify build: `netlify.toml` uses `@netlify/plugin-nextjs`; `next.config.js` sets `images.unoptimized: true` (required for Netlify without an image CDN).
