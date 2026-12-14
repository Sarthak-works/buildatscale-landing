/* =========================================================
   BuildAtScale landing page: SETTINGS
   This is the only file you need to edit before going live.
   Leave a value as "" to switch that feature off.
   ========================================================= */
window.BAS_CONFIG = {

  // 1. VSL video. Paste the EMBED url, not the normal page url.
  //    YouTube (unlisted):  https://www.youtube.com/embed/VIDEO_ID?rel=0&modestbranding=1
  //    Vimeo:               https://player.vimeo.com/video/VIDEO_ID
  //    Wistia / Loom / GHL video embed urls also work.
  VSL_EMBED_URL: "",

  // 2. GoHighLevel inbound webhook (Automation > Workflows > trigger "Inbound Webhook").
  //    Every popup form submission is posted here before the visitor goes to the booking page.
  GHL_WEBHOOK_URL: "https://services.leadconnectorhq.com/hooks/D3uW05lJoGIJYVAYOTME/webhook-trigger/acd9d801-0a2b-4c97-b1cc-8af82f4a6cd5",

  // 3. GoHighLevel calendar. EITHER paste the calendar widget url here
  //    (https://api.leadconnectorhq.com/widget/booking/XXXXXXXX)
  //    OR paste the full embed code into booking.html where it says PASTE GHL CALENDAR EMBED HERE.
  CALENDAR_URL: "",

  // 4. Meta Pixel ID (numbers only). Fires PageView on every page,
  //    Lead on form submit, and Schedule on the thank-you page.
  META_PIXEL_ID: "2582726468887077",

  // 5. Where the popup form sends people after they submit.
  BOOKING_PAGE: "booking.html"
};
