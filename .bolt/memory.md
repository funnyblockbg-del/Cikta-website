# Project memory

## Product intent & audience

- Single-wiki documentation site for **CIKTA**: a proposed post-quantum/hybrid cryptographic framework (draft specification), presented Wikipedia-style.
- Audience: developers/security engineers reading the spec — expects a readable, navigable article, not an app.
- Content is high-level secure design only: no working attack code, real keys, or exploit details; site carries a "draft specification, not an audited implementation" notice.
- Site contains all 12 spec sections: overview, architecture, algorithm choices, key management, CIKTA Script language (declarative, non-executable), library components, usage examples, migration, performance, security assumptions, deployment, update strategy.

## Brand personality & voice

- Encyclopedic, precise, neutral — like classic Wikipedia/RFC documentation.
- Trustworthy and cautious in tone; security notes phrased as "proposed"/"illustrative," avoiding overclaiming.

## Visual design & UX direction

- **Deliberately old-school classic-Wikipedia (Vector-era) aesthetic** — user explicitly rejected polished/modern "AI slop" styling. Avoid: rounded corners, drop shadows, gradients, accent colors, floating buttons, dark themed code blocks, card-style callouts.
- Faithful retro wiki look: white background, serif headings (Linux Libertine feel), plain sans-serif body, blue underlined-on-hover links, flat gray-bordered layout.
- Left sidebar is a plain "Contents" link list with a simple search box; header has site name + search; tab bar above the title ("Article / Talk / Read / Edit / View history") for authenticity.
- Bordered gray Table of Contents box inside the article; infobox as a plain right-floated table; "[edit]" links next to section headings.
- Tables use Wikipedia "wikitable" style (plain borders, gray header rows); code blocks are simple bordered light-gray boxes; callouts are Wikipedia-style "ambox" message boxes with a colored left edge bar.
- Footer mimics Wikipedia's license/categories footer.
- Search filters section titles and body content; sidebar highlights currently-read section via scroll tracking.
- Mobile: responsive (no floating nav button anymore — removed with the retro restyle).
- Built with Vite + React, Tailwind classes, lucide-react icons, `@/` path alias.

## Decisions, constraints & rationale

- Single-page wiki architecture (one long article + sidebar nav) chosen over multi-page routing.
- Retro restyle was a deliberate user-driven direction: prioritize authenticity over modern polish; keep functionality (search, scroll-tracking, all 12 sections) while stripping decorative UI.
- Sensitive-content policy: spec snippets (CIKTA Script grammar, API signatures) rendered as documentation only; key material always represented as opaque references — never real secrets, tokens, or key bytes in code or memory.
- Tables and code blocks preferred for structured spec data (API contracts, error codes) rather than prose.

## Open questions & assumptions

- No backend/search index — search is client-side over rendered content; may need pagination or virtualization if spec grows.
- Assumed English-only, light theme; dark mode and multi-language not yet requested.
- Infobox metadata (status/version) is hardcoded from the draft spec; may need a data-driven source if the spec updates.
- User may want an even more bare-bones (2008-era) Wikipedia look; degree of retro fidelity not fully pinned down.