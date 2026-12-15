# Universal Fitness & Sport Arena — Multi-Page Website

Responsive multi-page website for **Universal Fitness and Sport Arena** located on Guru Gobind Singh Marg / Nandanvan Road, Jarway Alias Hirapur, Raipur, Chhattisgarh 492099.

Each section is structured as its own standalone HTML page that opens individually and shares a consistent header, mobile navigation drawer, footer, and design system.

## Pages

- **`index.html`** — Home page with a looping, upright (portrait) hero background video (`assets/reel-C-xiGRAt8eF.mp4`, muted autoplay loop), live IST status chips, quick highlights, directory cards linking to each individual page, and community snapshot.
- **`sports.html`** — Sports & Turf Offerings with interactive category filters (`All`, `Turf Sports`, `Court Sports`, `Gym & Coaching`), direct links to pre-fill the booking page (`booking.html?sport=...`), and a **BMI & goal calculator** with a *Book Gym Trial* button.
- **`amenities.html`** — Amenities, Policies & Community Impressions covering all 4 free parking options, free Wi-Fi, clean restrooms, 24-hour listing, Google Pay support, and membership policy.
- **`gallery.html`** — Upright Instagram reel (play/pause), category filters, and a full-screen photo lightbox (prev/next, Esc / arrow keys).
- **`booking.html`** — Two modes (tabs; `?mode=tournament` opens the second):
  - *Standard booking*: 24-hour hourly slot picker (multi-select, merged ranges), live WhatsApp message preview, copy, send, and **Share Match Invite** (Web Share API with WhatsApp fallback); `?sport=` pre-selection.
  - *Tournament / Corporate Event*: registration form sent as a WhatsApp message.
  - **Per-player cost split calculator** (hours sync with the picked slots) and a **Google Pay / UPI advance** block (`upi://pay` deep link + copy UPI ID).
- **`contact.html`** — Location, live IST status, 7-day 24-hour weekly hours (with scheduled gym/coaching note), copyable Raipur address, phone (`062696 73000`), WhatsApp, Instagram (`@universal_fitness_hirapur`), and embedded Google Maps.

## Features

1. 24-hour hourly slot picker (`booking.html`)
2. Per-player cost split calculator (`booking.html`)
3. One-tap WhatsApp "Share Match Invite" (`booking.html`)
4. Google Pay / UPI advance-pay block (`booking.html`)
5. BMI & fitness-goal calculator with *Book Gym Trial* (`sports.html`)
6. Tournament & corporate registration form (`booking.html`)
7. Gallery with lightbox and upright reel (`gallery.html`)
8. Live IST clock / peak-hours indicator (`index.html`, `contact.html`, `booking.html`)

> **Placeholders to replace with real values:** the UPI ID (`6269673000@okbizaxis` in `booking.html`, `#upi-id-value`) and the hourly rates (₹600 / ₹800 / ₹1000 presets and the default ₹800 in the split calculator). Confirm slots with the desk before paying any advance.

## Project Structure

```text
universal-fitness-arena/
├── index.html          # Home page & JSON-LD structured data
├── sports.html         # Sports & Turf offerings + BMI calculator
├── amenities.html      # Amenities, policies & community highlights page
├── gallery.html        # Reel, photo gallery & lightbox
├── booking.html        # Slot picker, split calculator, invite, UPI, tournament form
├── contact.html        # Location, weekly hours, map & contact page
├── styles.css          # Shared responsive stadium-turf stylesheet
├── script.js           # Navigation, filters, booking tools, IST status & gallery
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

Open any page individually:
- `http://127.0.0.1:8080/index.html`
- `http://127.0.0.1:8080/sports.html`
- `http://127.0.0.1:8080/amenities.html`
- `http://127.0.0.1:8080/gallery.html`
- `http://127.0.0.1:8080/booking.html`
- `http://127.0.0.1:8080/contact.html`
