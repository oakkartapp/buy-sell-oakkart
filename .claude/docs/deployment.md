# Oakkart — Deployment Module
**Vercel + environment setup**

---

## Environment Variables (All Required)

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server only, never expose

# Razorpay
NEXT_PUBLIC_RAZORPAY_KEY_ID=      # live key
RAZORPAY_KEY_SECRET=              # server only

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# App
NEXT_PUBLIC_APP_URL=https://oakkart.com
NEXT_PUBLIC_WHATSAPP_DEFAULT=91XXXXXXXXXX

# Analytics
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

---

## Vercel Setup

```
1. Connect GitHub repo to Vercel
2. Add all env variables in Vercel dashboard
3. Set custom domain: oakkart.com
4. Enable Vercel Analytics (free)
5. Set region: Singapore (closest to India)
```

---

## Pre-Launch Checklist

```
SEO:
[ ] Google Search Console — verify domain
[ ] Submit sitemap.xml
[ ] Test robots.txt
[ ] All pages have title + description
[ ] No broken links

Performance:
[ ] Lighthouse score > 80 on mobile
[ ] Images all optimised
[ ] No console errors
[ ] Test on Android Chrome (most common in India)

Security:
[ ] No API keys in client code
[ ] RLS enabled on all Supabase tables
[ ] HTTPS enforced
[ ] No sensitive data in URLs

Business:
[ ] Google Analytics working
[ ] Apply for AdSense
[ ] Razorpay account verified
[ ] Test payment flow end-to-end
[ ] Admin panel working
[ ] Post first real listing
[ ] Share in Facebook groups
```

---

## Monitoring (Free Tier)

```
Errors:     Sentry free tier
Uptime:     UptimeRobot (5-min checks, free)
Analytics:  Vercel Analytics + Google Analytics 4
Database:   Supabase dashboard
```
