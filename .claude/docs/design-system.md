# Oakkart — Design System
**Component patterns and visual rules for Claude Code**

---

## Colors (Tailwind Classes)
```
Primary green:   bg-primary / text-primary / border-primary
Accent amber:    bg-accent / text-accent
Surface:         bg-surface
Dark text:       text-dark
Muted text:      text-muted
Success:         text-success / bg-success
Error:           text-error / bg-error
Border:          border-border
```

---

## Typography Patterns

```tsx
// Page title (H1)
<h1 className="font-display text-3xl font-bold text-dark md:text-4xl">

// Section heading (H2)  
<h2 className="font-display text-2xl font-semibold text-dark">

// Card title
<h3 className="font-display text-lg font-semibold text-dark line-clamp-2">

// Body text
<p className="font-body text-base text-dark">

// Secondary/muted text
<p className="font-body text-sm text-muted">

// Price (always JetBrains Mono)
<span className="font-mono text-xl font-bold text-dark">₹15,000</span>

// Badge/pill text
<span className="font-body text-xs font-medium">
```

---

## Component Patterns

### Button
```tsx
// Primary (green)
<button className="bg-primary hover:bg-primary/90 text-white font-body font-medium 
  px-6 py-3 rounded-xl transition-colors duration-200 min-h-[44px]">

// Secondary (outlined)
<button className="border-2 border-primary text-primary hover:bg-primary/5 
  font-body font-medium px-6 py-3 rounded-xl transition-colors duration-200">

// Accent (amber - for CTAs like "Post Listing")
<button className="bg-accent hover:bg-accent/90 text-white font-body font-medium 
  px-6 py-3 rounded-xl transition-colors duration-200">

// WhatsApp button (always green, always full width on mobile)
<button className="bg-[#25D366] hover:bg-[#20BD5C] text-white font-body font-medium 
  px-6 py-3 rounded-xl flex items-center gap-2 transition-colors duration-200">
  <WhatsappIcon /> Chat on WhatsApp
</button>
```

### Listing Card
```tsx
<div className="bg-white rounded-xl border border-border overflow-hidden 
  hover:shadow-md transition-shadow duration-200 cursor-pointer">
  {/* Photo: always 4:3 ratio */}
  <div className="relative aspect-[4/3] bg-gray-100">
    <Image fill className="object-cover" />
    {/* Featured badge */}
    {isFeatured && (
      <span className="absolute top-2 left-2 bg-accent text-white 
        text-xs font-medium px-2 py-1 rounded-md">⭐ Featured</span>
    )}
    {/* Save button */}
    <button className="absolute top-2 right-2 bg-white/90 rounded-full p-1.5">
      <Heart className="w-4 h-4" />
    </button>
  </div>
  {/* Content */}
  <div className="p-3">
    <p className="font-mono text-lg font-bold text-dark">₹15,000</p>
    <h3 className="font-body text-sm font-medium text-dark line-clamp-2 mt-0.5">
    <p className="font-body text-xs text-muted mt-1 flex items-center gap-1">
      <MapPin className="w-3 h-3" /> Andheri West, Mumbai
    </p>
    <div className="flex items-center justify-between mt-2">
      {isVerified && <span className="text-xs text-success flex items-center gap-1">
        <CheckCircle className="w-3 h-3" /> Verified
      </span>}
      <span className="text-xs text-muted">2d ago</span>
    </div>
  </div>
</div>
```

### Verified Badge
```tsx
<span className="inline-flex items-center gap-1 bg-success/10 text-success 
  text-xs font-medium px-2 py-0.5 rounded-full">
  <CheckCircle className="w-3 h-3" /> Verified
</span>
```

### Featured Badge
```tsx
<span className="inline-flex items-center gap-1 bg-accent/10 text-accent 
  text-xs font-medium px-2 py-0.5 rounded-full">
  ⭐ Featured
</span>
```

### Skeleton Loader (always use for loading states)
```tsx
<div className="animate-pulse">
  <div className="aspect-[4/3] bg-gray-200 rounded-t-xl" />
  <div className="p-3 space-y-2">
    <div className="h-5 bg-gray-200 rounded w-1/2" />
    <div className="h-4 bg-gray-200 rounded w-3/4" />
    <div className="h-3 bg-gray-200 rounded w-1/3" />
  </div>
</div>
```

### Input field
```tsx
<input className="w-full border border-border rounded-xl px-4 py-3 
  font-body text-dark placeholder:text-muted
  focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
  transition-colors duration-200 min-h-[44px]" />
```

### Pill/chip selector (for form options)
```tsx
// Selected state
<button className="px-4 py-2 rounded-full border-2 border-primary 
  bg-primary/5 text-primary font-body text-sm font-medium">
// Unselected state  
<button className="px-4 py-2 rounded-full border border-border 
  text-muted font-body text-sm hover:border-primary hover:text-primary">
```

---

## Layout Patterns

### Page wrapper
```tsx
<main className="min-h-screen bg-surface">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
```

### Section with heading
```tsx
<section className="py-8 md:py-12">
  <div className="flex items-center justify-between mb-6">
    <h2 className="font-display text-2xl font-semibold text-dark">
    <Link className="text-primary text-sm font-medium hover:underline">
      See all →
    </Link>
  </div>
```

### Browse layout (sidebar + content)
```tsx
<div className="flex gap-6">
  {/* Sidebar - hidden on mobile */}
  <aside className="hidden lg:block w-72 flex-shrink-0">
  {/* Main content */}
  <div className="flex-1 min-w-0">
```

### Grid layouts
```tsx
// Listing grid
<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">

// Category grid
<div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">

// Stats bar
<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
```

---

## Spacing Rules
```
Between sections on homepage: py-12 md:py-16
Between cards in grid: gap-3 md:gap-4
Card internal padding: p-3 md:p-4
Section heading margin bottom: mb-6
Component internal spacing: space-y-2 or space-y-3
```

---

## Animation Rules
```tsx
// Hover effects (CSS only, no JS)
hover:shadow-md transition-shadow duration-200
hover:scale-[1.02] transition-transform duration-200

// Page transitions — use Next.js built-in only
// No heavy animation libraries on mobile

// Loading skeleton
animate-pulse

// Fade in (Tailwind only)
opacity-0 animate-fade-in  // define in globals.css
```

---

## Mobile-Specific Patterns

### Sticky bottom CTA (listing detail page)
```tsx
<div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border 
  p-4 flex items-center justify-between lg:hidden z-50">
  <span className="font-mono text-lg font-bold text-dark">₹15,000</span>
  <button className="bg-[#25D366] text-white px-6 py-2.5 rounded-xl 
    font-body font-medium flex items-center gap-2">
    💬 WhatsApp Seller
  </button>
</div>
```

### Filter drawer trigger (mobile)
```tsx
<button className="fixed bottom-4 left-4 bg-dark text-white 
  px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 
  lg:hidden z-40 font-body text-sm font-medium">
  <SlidersHorizontal className="w-4 h-4" /> Filters
</button>
```
