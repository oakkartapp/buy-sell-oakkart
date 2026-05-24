# Oakkart — Claude Code Rules

## Session Start Protocol
At the start of every session:
1. Read `.claude/index.md` first — it has the full module table and critical rules
2. Read `.claude/docs/[relevant-module].md` before writing any code

Example prompt to give Claude:
> Today we are working on: listing detail page
> Relevant modules: pages-listings, database, seo

Available modules: database, design-system, seo, auth, payments, performance, deployment,
pages-listings, pages-public, pages-dashboard, pages-business, pages-services, forms, leads, data

## Git Discipline
- One feature = one branch: `git checkout -b feature/browse-page`
- Never commit directly to main
- Never commit `.env.local` (contains real Supabase credentials)
- Branch naming: `feature/`, `fix/`, `seo/`, `refactor/`

## Commit Message Format
```
feat: add browse page with filter sidebar
fix: price formatting on listing card
seo: add structured data to listing detail
refactor: extract listing card to shared component
```

## Testing Requirement
- **Primary test device: Android Chrome on mobile** — not desktop, not iPhone only
- 80% of Oakkart users are on Android Chrome in India
- Test every UI change on mobile viewport before committing
- Check real 4G-equivalent load times for image-heavy pages

## Project Links
- GitHub: https://github.com/oakkartapp/buy-sell-oakkart
- Supabase: https://lhqucjxgkintwrqwohau.supabase.co
