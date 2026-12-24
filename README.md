# BuildAtScale VSL landing page

How the funnel runs: **index.html** (VSL page) → CTA opens the popup form → **booking.html** (GHL calendar) → GHL redirects to **thank-you.html**.

```
landing-page/
├── index.html          VSL landing page + popup form
├── booking.html        Step 2: pick a time (GHL calendar)
├── thank-you.html      After booking
└── assets/
    ├── css/style.css
    ├── js/config.js    ← all settings live here
    ├── js/main.js
    └── img/            logo.png, logo-original.png, favicon.png (+ case study screenshots)
```

## Deploy
Upload the **whole folder** as it is. It works on Netlify (drag and drop), Vercel, Hostinger, cPanel or GHL's own hosting. No build step is needed. A subdomain like `growth.buildatscale.com` works well.

## Before going live: fill these in

Fill the first four in `assets/js/config.js`:

1. **VSL_EMBED_URL**: the embed URL for the video, from YouTube (unlisted), Vimeo, Wistia or Loom. The video block stays hidden until this is set, then appears automatically.
2. **GHL_WEBHOOK_URL**: ✅ **already connected** to the BuildAtScale inbound webhook. Each popup submission is sent as JSON with these fields:
   - from the form: `first_name`, `last_name`, `full_name`, `email`, `phone` (e.g. `+919876543210`), `country_code`, `phone_number` (exactly as typed), `instagram`, `business_type`, `monthly_revenue`
   - tracking: `form_name`, `source_page`, `landing_url`, `referrer`, `submitted_at`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`

   In the GHL workflow, add **Create/Update Contact** and map these fields. The webhook accepts requests from any domain, so it works on the live URL as well as locally.
3. **Calendar**: there are two ways to add it, pick one.
   - Paste the calendar widget URL (`https://api.leadconnectorhq.com/widget/booking/...`) into **CALENDAR_URL**, **or**
   - In `booking.html`, replace the placeholder inside `<div id="calendar-embed">` with the full GHL embed code.

   With either way, the name, email and phone from the popup are pre-filled in the calendar.
4. **META_PIXEL_ID**: ✅ **already set** (2582726468887077). The page fires these events:
   - `PageView` on every page
   - `InitiateCheckout` when the popup opens
   - `Lead` when the form is submitted
   - `Schedule` on the thank-you page

   Optimise the campaigns for `Lead`, and move to `Schedule` once you're getting 50+ a week.
5. **Thank-you redirect**: in GHL, open the calendar → Calendar Settings → Form/Confirmation → **Redirect to URL** → `https://YOUR-DOMAIN/thank-you.html`.
6. **Client results**: screenshots and follower counts were taken from the public profiles on 24 December 2026. To refresh them, replace the images in `assets/img/results/` and update the numbers in `index.html`.

## Needs Sarthak's OK before launch
- Permission to name Sagar, Hina, Akash and Jasmeet and show their numbers.
- The VSL should cover the 4 points listed under "In this video you'll see". Edit that list if the final video says something different.
- ~~Call length~~ confirmed: the GHL calendar is set to 30 min.
- A photo of Sarthak for the booking page (optional, see the comment in `booking.html`).

## Test before launch
1. Open the page, click any CTA, and submit the form empty. You should see the error messages.
2. Fill the form in. You should land on booking.html with "Thanks, [first name]" and the calendar pre-filled.
3. Book a test slot. GHL should redirect you to thank-you.html.
4. Check that the contact arrived in GHL and that the events show in Meta Events Manager → Test Events.
