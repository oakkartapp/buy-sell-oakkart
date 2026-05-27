# Oakkart — Reusable UI Patterns
Reference these before building any component.
Never recreate these patterns from scratch.

---

## Section Header Pattern
Used on: every browse page, dashboard page, homepage section

Props needed: title, badge?, subtitle?, viewAllHref?
Accent bar color matches section:
  Market → bg-amber-500
  Services → bg-indigo-500
  Business → bg-teal-500
  Dashboard → bg-primary

Pattern:
<div className="flex items-center justify-between mb-6">
  <div className="flex items-center gap-3">
    <div className="w-1 h-8 bg-[ACCENT] rounded-full" />
    <div>
      <div className="flex items-center gap-2">
        <h2 className="font-display font-bold 
          text-xl text-gray-900">{title}</h2>
        {badge && (
          <span className="bg-[ACCENT]/10 
            text-[ACCENT-TEXT] border border-[ACCENT]/20
            text-xs font-semibold px-2 py-0.5 
            rounded-full">{badge}</span>
        )}
      </div>
      {subtitle && (
        <p className="text-sm text-gray-500 mt-0.5">
          {subtitle}
        </p>
      )}
    </div>
  </div>
  {viewAllHref && (
    <Link href={viewAllHref}
      className="text-sm text-primary font-medium 
        hover:underline flex items-center gap-1">
      View All <ArrowRight className="w-3.5 h-3.5" />
    </Link>
  )}
</div>

---

## Empty State Pattern
Used on: every list page when no data exists

Required: icon (Lucide), title, description, ctaLabel, ctaHref
Optional: secondaryLabel, secondaryHref

Pattern:
<div className="text-center py-16 bg-white 
  rounded-2xl border border-gray-200">
  <div className="w-14 h-14 bg-gray-100 rounded-2xl
    flex items-center justify-center mx-auto mb-4">
    <Icon className="w-7 h-7 text-gray-400" />
  </div>
  <h3 className="font-semibold text-gray-900 mb-2">
    {title}
  </h3>
  <p className="text-sm text-gray-500 max-w-xs 
    mx-auto mb-6">
    {description}
  </p>
  <div className="flex gap-3 justify-center">
    <Link href={ctaHref}
      className="bg-primary text-white font-semibold
        text-sm px-5 py-2.5 rounded-xl">
      {ctaLabel}
    </Link>
    {secondaryLabel && (
      <Link href={secondaryHref}
        className="border border-gray-300 text-gray-700
          font-semibold text-sm px-5 py-2.5 rounded-xl">
        {secondaryLabel}
      </Link>
    )}
  </div>
</div>

---

## Skeleton Loading Pattern
Used on: every component that fetches data

Card skeleton (for listing/supplier cards):
<div className="animate-pulse">
  <div className="aspect-[4/3] bg-gray-200 
    rounded-t-xl" />
  <div className="p-3 space-y-2">
    <div className="h-4 bg-gray-200 rounded w-1/2" />
    <div className="h-3 bg-gray-200 rounded w-3/4" />
    <div className="h-3 bg-gray-200 rounded w-1/3" />
  </div>
</div>

Row skeleton (for table/list rows):
<div className="animate-pulse flex items-center 
  gap-4 px-5 py-4">
  <div className="w-12 h-12 bg-gray-200 rounded-xl 
    shrink-0" />
  <div className="flex-1 space-y-2">
    <div className="h-4 bg-gray-200 rounded w-1/2" />
    <div className="h-3 bg-gray-200 rounded w-1/3" />
  </div>
  <div className="h-8 w-20 bg-gray-200 rounded-lg" />
</div>

Page skeleton: Use loading.tsx in route folder.
Always wrap async server components in Suspense.

---

## Status Badge Pattern
Used on: listings, orders, subscriptions

const STATUS_CONFIG = {
  active:   { label: 'Active',       class: 'bg-green-100 text-green-700' },
  pending:  { label: 'Under Review', class: 'bg-amber-100 text-amber-700' },
  sold:     { label: 'Sold',         class: 'bg-blue-100 text-blue-700'   },
  expired:  { label: 'Expired',      class: 'bg-gray-100 text-gray-500'   },
  rejected: { label: 'Rejected',     class: 'bg-red-100 text-red-600'     },
  free:     { label: 'Free',         class: 'bg-primary/10 text-primary'  },
  pro:      { label: 'Pro',          class: 'bg-amber-100 text-amber-700' },
}

Pattern:
<span className={cn(
  "text-xs font-semibold px-2.5 py-1 rounded-full",
  STATUS_CONFIG[status].class
)}>
  {STATUS_CONFIG[status].label}
</span>

---

## Confirmation Modal Pattern
Used on: delete, mark sold, any destructive action

Props: isOpen, onClose, onConfirm, title, 
       description, confirmLabel, variant

variant: 'danger' (red) | 'warning' (amber) | 'default' (primary)

Pattern:
<Modal open={isOpen} onClose={onClose} title={title}>
  <p className="text-sm text-gray-600 mb-6">
    {description}
  </p>
  <div className="flex gap-3">
    <button onClick={onClose}
      className="flex-1 border border-gray-300 
        text-gray-700 font-semibold py-2.5 
        rounded-xl hover:bg-gray-50">
      Cancel
    </button>
    <button onClick={onConfirm}
      className={cn(
        "flex-1 text-white font-semibold py-2.5 rounded-xl",
        variant === 'danger' 
          ? "bg-red-600 hover:bg-red-700"
          : "bg-primary hover:bg-primary/90"
      )}>
      {confirmLabel}
    </button>
  </div>
</Modal>

---

## Filter Tabs Pattern
Used on: My Listings, Leads, any filtered list

Client component. Receives all data, filters client-side.
Never re-fetches on tab change.

Props: tabs (label + value + count), activeTab, onChange

Pattern:
<div className="flex gap-1 bg-gray-100 rounded-xl 
  p-1 mb-5 w-fit overflow-x-auto scrollbar-hide">
  {tabs.map(tab => (
    <button
      key={tab.value}
      onClick={() => onChange(tab.value)}
      className={cn(
        "px-4 py-1.5 rounded-lg text-sm font-medium",
        "whitespace-nowrap transition-colors",
        activeTab === tab.value
          ? "bg-white text-gray-900 shadow-sm"
          : "text-gray-500 hover:text-gray-700"
      )}>
      {tab.label}
      {tab.count !== undefined && (
        <span className={cn(
          "ml-1.5 text-xs",
          activeTab === tab.value
            ? "text-primary font-bold"
            : "text-gray-400"
        )}>
          ({tab.count})
        </span>
      )}
    </button>
  ))}
</div>

---

## Sticky Mobile Bottom Bar Pattern
Used on: listing detail, post form, any mobile CTA

Position: fixed bottom-0, full width, lg:hidden
Always add <div className="h-16 lg:hidden" /> 
spacer before footer to prevent content hiding.

Pattern:
<div className="fixed bottom-0 left-0 right-0
  bg-white border-t border-gray-200
  p-3 flex items-center gap-3 
  lg:hidden z-50">
  <div className="flex-1">
    <p className="font-mono font-bold text-lg 
      text-gray-900">{primaryInfo}</p>
    <p className="text-xs text-gray-500">
      {secondaryInfo}
    </p>
  </div>
  <button className="bg-primary text-white 
    font-bold text-sm px-6 py-3 rounded-xl">
    {ctaLabel}
  </button>
</div>
<div className="h-16 lg:hidden" />

---

## Horizontal Scroll Row Pattern
Used on: featured listings, similar items, 
         service categories, blog previews

Never use a grid for this. Always flex + overflow-x-auto.

Pattern:
<div className="flex gap-3 overflow-x-auto 
  scrollbar-hide pb-2 -mx-4 px-4 
  sm:mx-0 sm:px-0">
  {items.map(item => (
    <div key={item.id} className="w-44 shrink-0">
      <ItemCard item={item} />
    </div>
  ))}
</div>

Note: -mx-4 px-4 on mobile lets cards bleed to edge.
Remove on sm: breakpoint.

---

## Page Header Pattern (Dashboard pages)
Used on: every dashboard page top

Pattern:
<div className="flex items-center justify-between mb-6">
  <div>
    <h1 className="font-display font-bold text-2xl 
      text-gray-900">{title}</h1>
    {subtitle && (
      <p className="text-sm text-gray-500 mt-1">
        {subtitle}
      </p>
    )}
  </div>
  {action && (
    <Link href={action.href}
      className="bg-primary hover:bg-primary/90
        text-white font-semibold text-sm px-4 
        py-2.5 rounded-xl flex items-center gap-2">
      {action.icon && <action.icon className="w-4 h-4"/>}
      {action.label}
    </Link>
  )}
</div>

---

## Section Divider Pattern
Used on: homepage between sections

<div className="h-2 bg-gray-100 border-y 
  border-gray-200" />

---

## Info/Warning Banner Pattern
Used on: expiry warnings, upgrade prompts, 
         fraud alerts, empty state nudges

Variants: info (blue) | warning (amber) | 
          success (green) | danger (red)

Pattern:
<div className={cn(
  "rounded-xl p-4 flex items-start gap-3",
  variant === 'warning' && 
    "bg-amber-50 border border-amber-200",
  variant === 'info' && 
    "bg-blue-50 border border-blue-200",
  variant === 'success' && 
    "bg-green-50 border border-green-200",
  variant === 'danger' && 
    "bg-red-50 border border-red-200",
)}>
  <Icon className={cn(
    "w-4 h-4 shrink-0 mt-0.5",
    variant === 'warning' && "text-amber-600",
    variant === 'info' && "text-blue-600",
    variant === 'success' && "text-green-600",
    variant === 'danger' && "text-red-600",
  )} />
  <div className="flex-1">
    {title && (
      <p className={cn(
        "font-semibold text-sm mb-1",
        variant === 'warning' && "text-amber-900",
        variant === 'info' && "text-blue-900",
      )}>
        {title}
      </p>
    )}
    <p className={cn(
      "text-sm",
      variant === 'warning' && "text-amber-800",
      variant === 'info' && "text-blue-800",
    )}>
      {message}
    </p>
  </div>
  {action && (
    <button className="text-sm font-semibold 
      whitespace-nowrap shrink-0">
      {action}
    </button>
  )}
</div>
