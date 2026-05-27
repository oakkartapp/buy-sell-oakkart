# Skill: Frontend Design — Oakkart Edition
**How to make Oakkart UI world-class**

---

## Design Philosophy
Oakkart should feel like a premium Indian product:
- Clean like Zepto/Blinkit (fast, confident)
- Trusted like a community noticeboard
- Modern without being cold
- Local without being cheap

NOT: generic SaaS dashboard
NOT: cluttered like JustDial
NOT: boring like OLX

---

## Visual Hierarchy Rules

```
1. Price is always the most prominent element on listing cards
   → Large, bold, JetBrains Mono font

2. Photos do the selling — never compress them visually
   → Always 4:3 ratio, object-cover, no distortion

3. Trust signals (Verified badge) always visible
   → Never hidden or below fold

4. WhatsApp CTA is always green (#25D366)
   → Users associate this color with WhatsApp instantly
   → Never change this to primary green

5. One primary CTA per screen on mobile
   → Sticky bottom bar on listing detail
   → Never two competing CTAs side by side on mobile
```

---

## Component Aesthetics

### Cards
```
- White background (#FFFFFF)
- Subtle border (1px, #E5E7EB)
- Rounded corners (12px)
- Hover: shadow-md (never heavy shadows)
- Never use grey card backgrounds
```

### Badges
```
Verified:  Green pill (#10B981 bg at 10% opacity, #10B981 text)
Featured:  Amber pill (#F59E0B bg at 10% opacity, #F59E0B text)
New:       Blue pill (fresh listing indicator)
Trending:  Orange with fire emoji
```

### Empty States
```
Every empty state needs:
1. Illustrated icon (use Lucide, styled with primary color)
2. Friendly headline ("No listings yet in this area")
3. Helpful subtext ("Be the first to post here")
4. CTA button (Post a Listing / Browse Other Cities)

Never just show: "No results found"
```

---

## India-Specific UI Decisions

```
1. Language: English only (Phase 1)
   → Clean, professional English
   → Avoid: "kindly", "do the needful"
   → Use: direct, friendly tone

2. Phone numbers: Always +91 prefix
   → Input field: [+91] [__________]

3. Prices: Indian number format
   → ₹1,00,000 not ₹100,000
   → Always ₹ symbol, never "Rs." or "INR"

4. Addresses: Area first, then city
   → "Andheri West, Mumbai" not "Mumbai, Andheri West"

5. Time: Relative format preferred
   → "2 hours ago" not "May 23, 2025 at 3:45 PM"
   → "Today" / "Yesterday" for recent posts

6. Dark mode: NOT in Phase 1
   → 80% of Indian users use light mode
   → Add dark mode only after launch feedback
```

---

## Section Spacing (Homepage)

```
Hero section: py-16 md:py-24
Between major sections: py-12 md:py-16
Section headings: mb-6 md:mb-8
Card grids: gap-3 md:gap-4
```

---

## Color Usage Context

```
#1A6B3C (Primary Green):
→ Primary buttons
→ Links
→ Active states
→ Verified badge text
→ Logo

#F59E0B (Accent Amber):
→ "Post Listing" CTA (high visibility)
→ Featured badge
→ Promotional highlights
→ Star ratings
→ Warning states

#25D366 (WhatsApp Green):
→ ONLY WhatsApp contact buttons
→ Never use for other CTAs

#111827 (Dark):
→ All body text
→ Headings
→ Never pure black (#000000)

#FAFAF8 (Surface):
→ Page background
→ Never pure white (#FFFFFF) for page bg
→ White (#FFFFFF) only for cards
```
