# Rajath Consumables — PVC resin website

Separate Next.js 16 / React 19 project at `C:\Users\HP\Downloads\mvplogistics-home-clone`. The TULA project is untouched.

## Run

```powershell
npm install
npm run dev -- --port 3001
```

Preview http://localhost:3001. Both / and /en/main-en/ render the homepage.

## Current content

Rajath Consumables was established in 2017 and imports PVC resin for Indian manufacturers of pipes, furniture and other PVC products. These business details, the email and phone were supplied by the user.

- Supplied PDF logo exported without redrawing; full logo, symbol, 48px favicon and Apple touch icon are in `public/assets/brand`.
- Slate, sage and olive palette based on the supplied logo.
- Decorative section labels removed. Old MVP claims, partner logos, external language links and overseas contact details removed.
- Original video-led layout, 50/50 animated supply journey and desktop stacking cards retained.
- Hero, company and footer now use ocean cargo-ship footage instead of trucks. Local 20-second loops have blended seams, mobile encodes and matching poster images. Source and license notes: `public/assets/video/CREDITS.md`. Footage is illustrative, not the company's own vessels.
- Journey scroll input eases into position over 0.45 seconds. SVG faces update in place, route length is cached, and chapter space stays stable on small screens.
- Ten explicitly marked draft grade slots, not verified inventory. Edit `draftGrades` in `src/lib/content.ts` once the real grade list is available. No fake technical specifications or TDS downloads.
- FAQs cover the business, grades, TDS, monthly quantities and enquiries.

The general explanation of TDS and grade-specific documentation was checked against [INEOS Inovyn's manufacturer documentation](https://www.inovyn.com/products/specialty-vinyls/). This does not establish a supply relationship with that manufacturer.

## Enquiry form

Both inline and dialog forms require name, phone, email, product/grade and monthly quantity in metric tonnes. Quantity must be positive and allows two decimal places.

Recipient: info@rajathconsumables.com. Telephone: +91 96634 52422.

The form opens a `mailto:` draft containing the five fields. The visitor must send it from their email app. It does **not** send from a backend, persist personal data, or claim delivery. An email provider/backend is still needed for direct web submission.

## Editing

- `src/lib/content.ts`: navigation, product/service copy, contacts, draft grades.
- `src/components/resin-information.tsx`: grade catalogue and FAQ.
- `src/components/contact-form.tsx`: fields, validation and email draft.
- `src/components/editorial-sections.tsx`: company, animated supply process, mobile service cards.
- `src/app/rajath.css`: Rajath branding and new responsive sections.
- `src/lib/freight-route.ts`, `journey-motion.ts`, `truck-geometry.ts`: connected route and truck.
- `scripts/extract-brand.py`: deterministic exports from the supplied logo PDF.

## Checks

```powershell
npm run lint
npm run build
npm run check:ui
node scripts/check-journey.mjs
node scripts/check-freight-motion.mjs
npm run check:visual
npm run check:responsive
```

Playwright uses installed Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe`.
Screenshots are saved under `.reference/editorial`.
The older `check-interactions.mjs`, `verify-home.mjs` and `compare-screens.mjs` describe the historical MVP clone and are not acceptance tests for Rajath.

The page remains noindex until the real catalogue, supplied imagery rights and production form delivery are ready.

## Responsive coverage

The responsive check covers 15 viewport combinations from 320px to 2560px wide, including phone landscape, tablets, the 1024/1025px breakpoint and short laptop windows. A second check resizes one live page between mobile, desktop and 3840px, verifying chapter controls and pinning. The supply journey pins on phones, tablets and desktops: scrolling moves the truck and changes the chapter before releasing the page. Narrow screens use a compact vertical composition; landscape and desktop keep the 50/50 layout. Reduced-motion users retain an unpinned, manual-step version. The service stack remains desktop-only, with an accordion on smaller screens. Form inputs use 16px text, menus and dialogs remain scrollable, and screenshots are saved to `.reference/responsive/`.
