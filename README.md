# Universal Fitness & Sport Arena — Multi-Page Website

Responsive multi-page website for **Universal Fitness and Sport Arena** located on Guru Gobind Singh Marg / Nandanvan Road, Jarway Alias Hirapur, Raipur, Chhattisgarh 492099.

Each section is a standalone HTML page (pretty URLs without `.html` on the live site). All pages share the same header, "More" dropdown menu, mobile menu drawer, footer, light theme and design system.

Live site: `https://universal-fitness-arena-1nbgzm.freebuff.site`

## Pages (16)

- **`index.html`** — Home page with a looping hero background video (`assets/reel-C-xiGRAt8eF.mp4`, muted autoplay loop), live IST status, key stats, sport and facility highlights, trainers section, gallery preview, reviews preview, FAQ preview and contact call-to-action. Includes JSON-LD structured data, canonical link and social share tags.
- **`about.html`** — About the arena, its story, values and facilities.
- **`sports.html`** — Sports and turf offerings with interactive category filters (`All`, `Turf Sports`, `Court Sports`, `Gym & Coaching`) and direct links to pre-fill the booking page (`booking.html?sport=...`).
- **`programs.html`** — Programs and activities: box cricket, football, gym, badminton, pickleball, volleyball, coaching and tournaments.
- **`schedule.html`** — Arena timings (open 24 hours, Monday to Sunday) and gym/coaching batch timing notes in a table.
- **`pricing.html`** — Turf slot rate cards for three popular slot types (Day Turf, Night Floodlight, Prime Weekend), how rates work, and a note that all prices are confirmed before booking. Gym membership and coaching fees are shared on call or WhatsApp.
- **`trainers.html`** — Coaches and trainer roles. Trainer names, certifications and batch details are shared on request on WhatsApp or call.
- **`amenities.html`** — Amenities, policies and community highlights: free Wi-Fi, clean restrooms, 4 free parking options, 24-hour access and membership policy.
- **`gallery.html`** — Upright Instagram reel (play/pause), category filters, and a full-screen photo lightbox (prev/next, Esc / arrow keys).
- **`reviews.html`** — Google reviews and ratings from players and gym members.
- **`faq.html`** — Frequently asked questions: hours, booking, sports, parking, Wi-Fi, payments and location.
- **`booking.html`** — Booking page with two modes (tabs; `?mode=tournament` opens the second):
  - *Standard booking*: 24-hour hourly multi-select slot picker (merged ranges), live WhatsApp message preview, copy button and send button; `?sport=` pre-selection.
  - *Tournament / Corporate Event*: registration form sent as a WhatsApp message.
  - **Per-player cost split calculator** with hourly rate presets (₹600 Day Turf, ₹800 Night Floodlight, ₹1000 Prime Weekend; default ₹800) and **Share Match Invite** (Web Share API with WhatsApp fallback).
- **`contact.html`** — Location, live IST status, 7-day 24-hour weekly hours, copyable Raipur address, phone (`062696 73000`), WhatsApp, Instagram (`@universal_fitness_hirapur`) and embedded Google Maps.
- **`bmi.html`** — Free BMI calculator with a starter gym plan and result badge. Result updates as you type and is stored in the browser only.
- **`weight.html`** — Free weight planner: healthy weight range for your height and a steady week-by-week plan to reach your goal weight.
- **`assistant.html`** — Rule-based "Arena Assistant" chat that answers common questions about hours, booking, location, rates, parking, facilities and coaching, with quick-question chips.

## Shared Features

1. Header with primary links, **More ▾** dropdown, BMI Calculator button, call icon and Book a Slot button. Desktop switches to a hamburger menu at 1100 px.
2. Mobile menu drawer with all page links.
3. Floating **Ask Help** button (Call Now, WhatsApp, Read FAQs) and floating WhatsApp button.
4. Light theme with green turf accents; dark overlays only on the gallery lightbox and photo controls.
5. 24-hour hourly slot picker and per-player cost split calculator (`booking.html`).
6. One-tap WhatsApp "Share Match Invite" (`booking.html`).
7. Tournament and corporate registration form sent to WhatsApp (`booking.html`).
8. BMI calculator (`bmi.html`), weight planner (`weight.html`) and Arena Assistant (`assistant.html`).
9. Gallery with lightbox and upright reel (`gallery.html`).
10. Live IST clock / peak-hours indicator (`index.html`, `contact.html`, `booking.html`).
11. SEO basics on all pages: title, meta description under 160 characters, canonical link, Open Graph tags and Twitter card tags.
12. `robots.txt` and `sitemap.xml` covering all 16 pages.
13. Missing paths (such as the removed `/dashboard`) return the host's default 404 page.

> **Notes on content:** the site has no backend or database. Booking inquiries are sent through WhatsApp, and payments are handled at the arena desk; no online payment or UPI links are shown. Rates on `pricing.html` and the booking presets (₹600 / ₹800 / ₹1000 per hour) are indicative; confirm final rates on call or WhatsApp. Trainer names, certifications and batch fees are shown as "shared on request" until real details are supplied. BMI and weight planner data stay in the visitor's browser (`localStorage`) only.

## Project Structure

```text
universal-fitness-arena/
├── index.html          # Home page, JSON-LD structured data
├── about.html
├── sports.html         # Sports & Turf offerings with filters
├── programs.html
├── schedule.html
├── pricing.html        # Rate cards and pricing notes
├── trainers.html
├── amenities.html
├── gallery.html        # Reel, photo gallery & lightbox
├── reviews.html
├── faq.html
├── booking.html        # Slot picker, split calculator, invite, tournament form
├── contact.html        # Location, hours, map & contact
├── bmi.html            # BMI calculator
├── weight.html         # Weight planner
├── assistant.html      # Arena Assistant chat
├── robots.txt          # Crawl rules + sitemap link
├── sitemap.xml         # All 16 pages
├── styles.css          # Shared responsive stylesheet (light theme)
├── script.js           # Header menu, booking tools, BMI, weight planner, assistant, IST status, gallery
├── README.md           # Project documentation
└── assets/
    ├── icon.svg
    ├── reel-C-xiGRAt8eF.mp4
    ├── hero-turf.jpg
    ├── turf-sports.jpg
    ├── fitness-gym.jpg
    └── court-sports.jpg
```

## Preview Locally

Serve the directory with any static web server (bind to `127.0.0.1` on a safe port such as `8080`):

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Open any page individually, for example:
- `http://127.0.0.1:8080/index.html`
- `http://127.0.0.1:8080/pricing.html`
- `http://127.0.0.1:8080/booking.html`
- `http://127.0.0.1:8080/contact.html`

## How the Live Site Is Updated

- Editing files in `universal-fitness-arena/` does **not** change the live site by itself. The live site serves a copy uploaded at publish time from `sites/public/`.
- To publish edits: change the files, copy the HTML, CSS, JS and new static files into `sites/public/` (and remove deleted pages there), then ask Freebuff in chat to redeploy the site.
- After a change to `styles.css` or `script.js`, raise the `?v=` number on their links in all 16 HTML pages (for example `styles.css?v=27` to `styles.css?v=28`). This makes browsers load the new file instead of the cached old one.
- When a new page is added or removed, also update `sitemap.xml`, the header nav, footer and README.
