# Rayzr Digital — Client Delivery & Customization Guide

This guide explains how to adapt any of the four Rayzr Digital commercial website templates for a paying client without rewriting layout components.

## 1. Template Directory Overview

Each template pairs one centralized config file with one self-contained template component:

| Template | Industry | Config File | Component | Demo Route |
| :--- | :--- | :--- | :--- | :--- |
| Ember & Oak | Restaurant | `src/templates/configs/emberOakConfig.ts` | `src/templates/EmberOakTemplate.tsx` | `#/demo/ember-and-oak` |
| The Daily Grind | Speciality Café | `src/templates/configs/dailyGrindConfig.ts` | `src/templates/DailyGrindTemplate.tsx` | `#/demo/the-daily-grind` |
| Iron District | Gym & Fitness | `src/templates/configs/ironDistrictConfig.ts` | `src/templates/IronDistrictTemplate.tsx` | `#/demo/iron-district` |
| Maison Luxe | Unisex Salon | `src/templates/configs/maisonLuxeConfig.ts` | `src/templates/MaisonLuxeTemplate.tsx` | `#/demo/maison-luxe` |

## 2. Duplicating a Template for a New Client

1. Copy the repository into a new private client folder or repo (never overwrite the agency showcase).
2. Set the chosen template as the root component rendered by `src/App.tsx`.
3. Remove `DemoReturnBar` once delivering to a live paying client.
4. Change `<meta name="robots" content="noindex, nofollow">` back to `index, follow` in `index.html`, and update `<title>`, `<meta name="description">`, Open Graph tags, `public/robots.txt`, and `public/sitemap.xml` with the client's real domain.

## 3. Replacing Branding, Menus, Pricing & Staff

Open the client's config file under `src/templates/configs/`:
- **Brand & Typography**: Update `brand.name`, `brand.tagline`, and `palette`.
- **Contact & WhatsApp**: Fill `contact.email`, `contact.phoneDisplay`, `contact.whatsappNumber` (international digits only, e.g., `91XXXXXXXXXX`), `contact.address`, and `contact.mapsUrl`.
- **Opening Hours & Social Links**: Replace entries inside `hours` and `socialLinks`.
- **Menus / Services / Plans**: Edit `menu`, `services`, `memberships`, `schedule`, `trainers`, `stylists`, or `occasionPackages`.
- **Photography**: Place client-supplied or licensed images in `src/assets/images/` and update the paths in `images` and `gallery`.

## 4. Package Tier Feature Mapping

Set `packageTier` in the config file (`'basic' | 'professional' | 'premium'`) and hide sections outside the client's purchased tier:

- **Basic (₹2,999)**: Single-page layout, hero, business overview, menu/services display, WhatsApp contact button, Google Maps link, hours & address, basic SEO metadata.
- **Professional (₹5,999)**: Everything in Basic + interactive category/dietary filters, gallery lightbox, staff profiles, events/offers, validated enquiry forms, enhanced on-page SEO.
- **Premium (₹9,999)**: Everything in Professional + custom scroll choreography, interactive 3D hero element (where appropriate), scoped reservation/appointment workflow, optional basic admin dashboard, and approved third-party integrations.

## 5. Connecting Secure Enquiry Forms

Do not hardcode API keys in frontend files. Point `contact.enquiryEndpoint` to a secure HTTPS endpoint such as:
- A Cloudflare Pages Function / Worker that validates inputs and forwards via Resend, Mailgun, or Telegram.
- A managed form endpoint (e.g., Formspree) with domain origin restrictions enabled.
- A Supabase Edge Function if the client requests stored enquiry history.

## 6. Deploying to Cloudflare Pages

1. Push the standalone client repository to your private Git provider.
2. In Cloudflare Pages, connect the repository and set:
   - **Framework preset**: Vite
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. Add any required environment variables inside Cloudflare Pages → Settings → Environment Variables.
4. Deploy and verify desktop + mobile views before connecting DNS.

## 7. Connecting a Client-Owned Domain & Handover

1. Register the domain in the **client's own registrar account** (never hold client domains hostage).
2. Add the custom domain in Cloudflare Pages → Custom Domains and update the client's DNS records as instructed.
3. Verify HTTPS padlock, form delivery, WhatsApp link, Google Maps link, and mobile navigation.
4. Deliver: live URL, domain/hosting ownership confirmation, and a concise note on optional ₹499/month maintenance.
