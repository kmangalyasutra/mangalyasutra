# mangalyasutra.com V2 (visual redesign; rebranded from soulmates.com)

Static HTML/CSS/JS front end for mangalyasutra.com (Hindu / Kerala matrimony), redesigned in a Jeevansathi-style layout. Mobile first, Cabin font only, primary colour `#800020` (a deeper orange so white button text passes 4.5:1; the earlier `#F28C28` gave 2.45:1).

## Run
```bash
node "Soulmates Matrimony V2/dev-server.js"   # http://localhost:5174
```
**Needs `../api/index.js` and `../lib/` from the full project** (registered as `soulmates-v2` in `.claude/launch.json`). Those folders are not in the workspace right now, so a fresh start fails with `Cannot find module '../api/index.js'`. Restore them before running or deploying.

## Pages
- `index.html`: header + menu, photo-carousel hero (3 photos, fades every 6 s, prev/next arrows), "Why families choose" card, "two families" band, sample profiles (4 fictional cards with AI-generated portraits; replace with real, consented members later), steps, browse-by chips, safety band, FAQ, Contact Us (form), closing banner, footer menu columns, Register Free pop-up, back-to-top button.
- `terms.html`, `privacy.html`: same header/footer. `app.html`, `admin.html`: member app / admin, re-skinned by `app-v2.css`; signed-out visitors are sent to `index.html#register`.
- There is no login or register page. Every "Register Free" button opens the pop-up (name, +91 mobile, Male/Female, age 18-60, mother tongue, Kerala district). A number that is already registered gets a login code instead.

## New pages (Dec 2026): full registration, profile list, profile page
These three pages run on **sample data** (`js/profiles-data.js`: 24 fictional brides and grooms, made up for testing) until the backend (`../api`, `../lib`, Supabase) is restored. Nothing on them is sent or stored on a server.
- `register-full.html` (`/register-full`) + `js/register-full.js`: the "maximum details" form in 9 steps (Basic, Religion and community, Education and career, Family, Lifestyle and appearance, Where you live, Partner preferences, Photos and about, Check and submit). Required vs optional per the requirement analysis, inline validation, legal ages (men 21+, women 18+) from the date of birth, a "Private / After interest" tag on sensitive questions, review step with Edit links, success screen. Questions are defined once in the `STEPS` list. A draft is kept in this browser's localStorage (`ms-reg-draft-v1`) **without** mobile, email, birth time/place, family contact, health note or photos; "Clear all answers" (in the demo card) clears it. "Continue demo" is demo only: remove it before launch. Photos are previewed in the browser only.
- `profiles.html` (`/profiles`) + `js/profiles.js`: All / Brides / Grooms switch, name or profile ID search, filters (age, height, marital status, community, religion, mother tongue, district, education, profession, food habit, with photo, mobile verified), sort, result count, removable filter chips, "Show more profiles" (8 at a time), empty state. Filters sit in a side column from 1024px and in a bottom sheet below that. Filter choices are kept in the page address (no personal data).
- `profile.html?id=MS1001` (`/profile?id=...`) + `js/profile.js`: one template for brides and grooms: photo (or avatar / blurred photo when the person shares photos only after an interest), key facts, Send interest and Shortlist (preview only), Report, sections for About, Basic, Religion and horoscope, Education and career, Family, Lifestyle, Location, What she/he is looking for, Contact details. Mobile, email, income, birth time/place, horoscope and family contact are shown as locked ("Shared after she accepts your interest"); home address is never shown. Back to results keeps the filters; Previous / Next follow the current result order. Phones get a sticky "Send interest" bar.
- `css/matri.css`: styles for the three pages (loads after `v2.css`, reuses its tokens).
- Menu and footer on every page now link to Browse profiles; the footer also links to Complete your profile. From 860px to 1099px the header keeps the menu button (six links do not fit inline there).
- To connect later: POST the `state.data` object in `register-full.js` to a profile API; replace `MS_PROFILES` with `GET /api/search`; wire Send interest / Shortlist / Report to the member API. Every new field needs database columns and server-side validation, including the age rule.
- Local preview without the backend: any static server with clean URLs (e.g. `npx serve`), not `dev-server.js`.

## Member demo (front end only)
- Every Register Free button opens `/register-full`; "Fill with demo details" fills it with the sample groom MS1004.
- `/login` has one button, "Continue as demo member" (MS1004). No password or OTP yet.
- Members get `/member`, `/profiles`, `/profile`, `/activity`, `/my-profile`; guests are sent to `/login`.
- Members see the opposite gender only (`MSM.canSee` in `js/member.js`). This is a display rule, not privacy protection: the backend must enforce it.
- Saved in localStorage: `ms-demo-session-v1`, `ms-demo-shortlist-v1`, `ms-demo-interests-v1`. Mobile and email are not kept.

## Folder layout
```
*.html            pages (kept at root so URLs and redirects stay unchanged)
css/              tokens, v2 (public), app + app-v2 (member/admin)
js/               site, parallax, hero-carousel, profiles-scroll, contact, register, site-config, app, admin
images/hero/      carousel photos (+ -sm variants)
images/profiles/  sample profile portraits
images/sections/  family-art, contact-photo, closing-banner bg
images/brand/     logo
images/icons/     favicon-32/192, apple-touch-icon (favicon.ico stays at root)
images/source/    original images (not deployed)
dev-server.js     local server
```

## Files
- `css/v2.css`: all public styles, written mobile first (`min-width` queries at 480 / 640 / 860 / 1024). Buttons have no borders. `--on-rose` is white (text on orange).
- JS (in `js/`): `site.js` (menu, sticky phone CTA, back-to-top), `parallax.js` (subtle parallax and reveals; off under `prefers-reduced-motion`), `hero-carousel.js` (photo fade + prev/next arrows), `profiles-scroll.js` (auto-scrolling profile row), `contact.js`, `register.js`, `site-config.js`.
- Images (in `images/`): `hero/01-03.jpg` carousel, `family-art.jpg`, `profile-1..4.jpg` (AI-generated, fictional people), `contact-photo.jpg`, `hero-bg-sm.jpg` (closing banner), `logo-header.png`, favicon set (`favicon.ico`, `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png`, cropped from `Images/favicon.png`). Originals are in `images/source/`.

## Backend changes made for V2 (in `../api`, `../lib`, `../supabase`)
- Registration accepts age instead of date of birth, mother tongue and district optional (`lib/validate.js`; `users.mother_tongue` and `users.district` made nullable).
- `POST /api/contact` plus a `contact_messages` table. Messages are stored only: nothing emails them and the admin page does not list them. Run the new `create table` and the `alter` statements in Supabase before going live.

## Known points
- Primary orange is `#800020` (white text 4.5:1). The brand orange `#F28C28` fails with white text (2.45:1), so it is only used if buttons go back to dark text.
- Registration shows a consent notice ("By registering you agree to...") instead of a checkbox.
- Legal text and FAQ are copied from V1 and are still drafts.
- Reduced-motion and the Supabase code paths were not tested.

- Rebrand (Nov 2026): name, logo and favicons are now mangalyasutra.com. The logo and favicon are placeholder wordmarks generated in Georgia Bold; replace `images/brand/logo-header.png` and `images/icons/*` when the client sends final artwork.
- New `philosophy.html` (Our Philosophy). The coupon box in the register pop-up is front end only: the value is not sent or validated until the backend supports it. The age list shows only legal ages (men 21+, women 18+) with no minimum-age error message. The contact subject list is now General Enquiry / Franchise Partnership Opportunity / Report an Issue (the backend may need to accept these values).
