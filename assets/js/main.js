/* BuildAtScale landing page logic. Settings live in config.js. */
(function () {
  var C = window.BAS_CONFIG || {};
  var page = document.body.getAttribute("data-page");

  /* ---------- Meta Pixel ---------- */
  if (C.META_PIXEL_ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq("init", C.META_PIXEL_ID);
    fbq("track", "PageView");
    if (page === "thank-you") fbq("track", "Schedule");
  }
  function track(ev, data) { if (window.fbq) fbq("track", ev, data || {}); }

  /* ---------- Keep UTMs for the whole visit ---------- */
  var params = new URLSearchParams(location.search);
  ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","fbclid"].forEach(function (k) {
    if (params.get(k)) sessionStorage.setItem("bas_" + k, params.get(k));
  });
  if (!sessionStorage.getItem("bas_landing_url")) sessionStorage.setItem("bas_landing_url", location.href);

  /* ---------- VSL ---------- */
  var vsl = document.getElementById("vsl-frame");
  if (vsl && C.VSL_EMBED_URL) {
    document.getElementById("vsl").hidden = false;
    document.getElementById("learn-title").textContent = "In this video you'll see";
    vsl.innerHTML = '<iframe src="' + C.VSL_EMBED_URL + '" title="BuildAtScale video" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>';
  }

  /* ---------- Popup form ---------- */
  var modal = document.getElementById("apply");
  if (modal) {
    var form = document.getElementById("apply-form");
    var lastFocus = null;

    function openModal(e) {
      if (e) e.preventDefault();
      lastFocus = document.activeElement;
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      // on phones, don't pop the keyboard straight away; let them see the whole form first
      if (window.matchMedia("(pointer:fine)").matches) setTimeout(function () { form.querySelector("input").focus(); }, 60);
      else modal.querySelector(".modal-box").scrollTop = 0;
      track("InitiateCheckout"); // "opened the form" signal for Meta
    }
    function closeModal() {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    document.querySelectorAll("[data-open-form]").forEach(function (b) { b.addEventListener("click", openModal); });
    modal.querySelector(".modal-close").addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("open")) closeModal(); });

    function setErr(name, on) {
      var f = form.querySelector('[name="' + name + '"]').closest(".field");
      f.classList.toggle("err", on);
      return !on;
    }
    function validate() {
      var ok = true;
      var d = Object.fromEntries(new FormData(form));
      ok = setErr("full_name", d.full_name.trim().length < 2) && ok;
      ok = setErr("email", !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) && ok;
      ok = setErr("phone", d.phone.replace(/\D/g, "").length < 8) && ok;
      ok = setErr("business_type", !d.business_type) && ok;
      ok = setErr("monthly_revenue", !d.monthly_revenue) && ok;
      return ok;
    }
    form.querySelectorAll("input,select").forEach(function (el) {
      el.addEventListener("input", function () { el.closest(".field").classList.remove("err"); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) { var first = form.querySelector(".err input,.err select"); if (first) first.focus(); return; }
      var btn = form.querySelector("button[type=submit]");
      btn.disabled = true; btn.firstChild.nodeValue = "One second… ";

      var d = Object.fromEntries(new FormData(form));
      var name = d.full_name.trim();
      var parts = name.split(/\s+/);
      var digits = d.phone.replace(/[^\d]/g, "");
      var cc = d.country_code || "";
      if (!cc && /^\+/.test(d.phone.trim())) cc = "+"; // "Other" country: keep the + they typed
      var payload = {
        // every field from the form
        first_name: parts[0],
        last_name: parts.slice(1).join(" "),
        full_name: name,
        email: d.email.trim().toLowerCase(),
        phone: cc + digits,                         // E.164 style, e.g. +919876543210 (GHL's phone field)
        country_code: d.country_code || "other",
        phone_number: d.phone.trim(),                // exactly as typed
        instagram: d.instagram.trim(),
        business_type: d.business_type,              // "What do you sell?"
        monthly_revenue: d.monthly_revenue,          // "Monthly revenue"
        // tracking
        form_name: "BuildAtScale VSL popup",
        source_page: location.origin + location.pathname,
        landing_url: sessionStorage.getItem("bas_landing_url") || location.href,
        referrer: document.referrer || "",
        submitted_at: new Date().toISOString()
      };
      ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","fbclid"].forEach(function (k) {
        payload[k] = sessionStorage.getItem("bas_" + k) || "";
      });

      // keep details for the booking page so the calendar can pre-fill (kept in the browser, not in the url)
      sessionStorage.setItem("bas_lead", JSON.stringify({
        first_name: payload.first_name, last_name: payload.last_name,
        email: payload.email, phone: payload.phone
      }));

      track("Lead", { content_name: payload.business_type, value: 0, currency: "INR" });

      var go = function () { location.href = C.BOOKING_PAGE || "booking.html"; };
      if (C.GHL_WEBHOOK_URL) {
        var done = false; var finish = function () { if (!done) { done = true; go(); } };
        // fallback for blocked/failed requests: form-encoded "simple" request that needs no CORS check
        var fallback = function () {
          try {
            fetch(C.GHL_WEBHOOK_URL, { method: "POST", mode: "no-cors", body: new URLSearchParams(payload), keepalive: true })
              .then(finish, finish);
          } catch (e2) { finish(); }
        };
        try {
          // GHL's webhook allows any origin, so this works the same on localhost and the live domain
          fetch(C.GHL_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            keepalive: true
          }).then(function (r) { if (r.ok) finish(); else fallback(); }, fallback);
        } catch (err) { fallback(); }
        setTimeout(finish, 4000); // never leave someone stuck on a slow webhook
      } else {
        setTimeout(go, 300);
      }
    });

    /* sticky mobile CTA shows after the hero */
    var sticky = document.querySelector(".sticky");
    var hero = document.querySelector(".hero");
    if (sticky && hero && "IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        sticky.classList.toggle("show", !en[0].isIntersecting);
      }).observe(hero);
    }
  }

  /* ---------- Booking page: calendar + pre-fill ---------- */
  if (page === "booking") {
    var lead = {};
    try { lead = JSON.parse(sessionStorage.getItem("bas_lead") || "{}"); } catch (e) {}
    var hi = document.getElementById("hi-name");
    if (hi && lead.first_name) hi.textContent = ", " + lead.first_name;

    var box = document.getElementById("calendar-embed");
    function prefillUrl(url) {
      if (!lead.email) return url;
      var q = new URLSearchParams();
      if (lead.first_name) q.set("first_name", lead.first_name);
      if (lead.last_name) q.set("last_name", lead.last_name);
      q.set("email", lead.email);
      if (lead.phone) q.set("phone", lead.phone);
      return url + (url.indexOf("?") > -1 ? "&" : "?") + q.toString();
    }
    if (box && C.CALENDAR_URL) {
      var id = "bas_cal_" + Date.now();
      box.innerHTML = '<iframe src="' + prefillUrl(C.CALENDAR_URL) + '" scrolling="no" id="' + id + '"></iframe>';
      var s = document.createElement("script");
      s.src = "https://link.msgsndr.com/js/form_embed.js";
      document.body.appendChild(s);
    } else if (box) {
      // calendar embed pasted straight into booking.html: add pre-fill to its iframe
      var fr = box.querySelector("iframe");
      if (fr && fr.src && !fr.dataset.prefilled) { fr.dataset.prefilled = "1"; fr.src = prefillUrl(fr.src); }
    }
  }
})();
