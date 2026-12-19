/**
 * Ayushi & Aman — Ring Ceremony Interactive Script
 * Zero dependencies · GPU-friendly transforms & opacity · Accessible
 */
(function () {
  "use strict";

  const cfg = window.INVITE_CONFIG || {};
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SESSION_MUSIC_KEY = "aa_invite_music_playing";

  /* ------------------------------------------------------------------
     1. Hydrate editable content from config.js
     ------------------------------------------------------------------ */
  function hydrateFromConfig() {
    const ev = cfg.event || {};
    const venue = cfg.venue || {};

    const textBindings = {
      introLine: ev.introLine,
      eventTitle: ev.title,
      brideName: ev.bride?.name,
      groomName: ev.groom?.name,
      brideRelation: ev.bride?.relation,
      groomRelation: ev.groom?.relation,
      displayDay: ev.displayDay,
      displayTime: ev.displayTime,
      heroDate: ev.displayDay && ev.displayDate ? `${ev.displayDay}, ${ev.displayDate}` : "",
      signOff: ev.signOff,
      venueName: venue.name,
      venueAddress: venue.address,
      travelNote: venue.travelNote,
    };

    document.querySelectorAll("[data-bind]").forEach((el) => {
      const key = el.getAttribute("data-bind");
      const val = textBindings[key];
      if (typeof val === "string" && val.length > 0) {
        el.textContent = val;
      }
    });

    // Travel note toggle
    const travelNoteEl = document.getElementById("venueTravelNote");
    if (travelNoteEl && !venue.travelNote) {
      travelNoteEl.hidden = true;
    }

    // Venue embed & directions URL
    const mapFrame = document.getElementById("venueMapFrame");
    if (mapFrame && venue.embedUrl) {
      mapFrame.src = venue.embedUrl;
    }

    const dirBtn = document.getElementById("directionsBtn");
    if (dirBtn && venue.directionsUrl) {
      dirBtn.href = venue.directionsUrl;
    }

    // Couple photos from config
    const gallery = document.getElementById("coupleGallery");
    if (gallery && Array.isArray(cfg.photos) && cfg.photos.length > 0) {
      gallery.innerHTML = "";
      if (cfg.photos.length === 1) {
        gallery.classList.add("is-single");
      }
      cfg.photos.forEach((photo, idx) => {
        const figure = document.createElement("figure");
        figure.className = `glass-card photo-frame ${
          idx === 0 ? "photo-frame--primary" : "photo-frame--secondary"
        }`;
        figure.setAttribute("data-reveal", "");
        figure.setAttribute("data-parallax", idx % 2 === 0 ? "0.055" : "-0.045");
        if (idx > 0) {
          figure.style.setProperty("--reveal-delay", `${idx * 140}ms`);
        }

        const viewport = document.createElement("div");
        viewport.className = "photo-frame__viewport";

        const img = document.createElement("img");
        img.src = photo.src;
        img.alt = photo.alt || `${ev.couple || "Couple"} photograph ${idx + 1}`;
        img.width = 800;
        img.height = 1000;
        img.loading = "lazy";
        img.decoding = "async";
        viewport.appendChild(img);
        figure.appendChild(viewport);

        if (photo.caption) {
          const caption = document.createElement("figcaption");
          caption.className = "photo-frame__caption";
          caption.textContent = photo.caption;
          figure.appendChild(caption);
        }

        gallery.appendChild(figure);
      });
    }

    // RSVP WhatsApp button
    const rsvpWrap = document.getElementById("rsvpWrap");
    const rsvpBtn = document.getElementById("rsvpBtn");
    const rsvpLabel = document.getElementById("rsvpBtnLabel");
    const rsvpHint = document.getElementById("rsvpHint");
    const rsvp = cfg.rsvp || {};

    if (rsvpWrap) {
      if (!rsvp.enabled) {
        rsvpWrap.hidden = true;
      } else if (rsvpBtn) {
        const cleanPhone = String(rsvp.whatsappNumber || "").replace(/[^\d]/g, "");
        const msg = encodeURIComponent(rsvp.message || "");
        rsvpBtn.href = cleanPhone
          ? `https://wa.me/${cleanPhone}?text=${msg}`
          : "#closing";
        if (rsvpLabel && rsvp.label) rsvpLabel.textContent = rsvp.label;
        if (rsvpHint) rsvpHint.hidden = !rsvp.isPlaceholder;
      }
    }

    // Optional music attribution credit
    const musicCredit = document.getElementById("musicCredit");
    if (musicCredit && cfg.music?.attribution) {
      musicCredit.textContent = `Music: ${cfg.music.attribution}`;
      musicCredit.hidden = false;
    }

    // Google Calendar URL builder
    const gCalLink = document.getElementById("googleCalendarLink");
    if (gCalLink) {
      gCalLink.href = buildGoogleCalendarUrl();
    }
  }

  /* ------------------------------------------------------------------
     2. Background Music Controller (session state + graceful fallback)
     ------------------------------------------------------------------ */
  const audio = document.getElementById("bgMusic");
  const musicToggle = document.getElementById("musicToggle");
  const introSoundNote = document.getElementById("introSoundNote");
  let musicAvailable = Boolean(cfg.music?.enabled && cfg.music?.src);
  let musicLoaded = false;

  if (musicToggle && !musicAvailable) {
    musicToggle.hidden = true;
  }

  if (introSoundNote && (prefersReducedMotion || !musicAvailable)) {
    introSoundNote.textContent = !musicAvailable
      ? "Tap to reveal the invitation"
      : "Reduced motion is on · music stays paused until you tap play";
  }

  function ensureAudioSrc() {
    if (!audio || !musicAvailable || musicLoaded) return;
    audio.src = cfg.music.src;
    audio.volume = typeof cfg.music.defaultVolume === "number" ? cfg.music.defaultVolume : 0.42;
    musicLoaded = true;

    audio.addEventListener("error", () => {
      musicAvailable = false;
      setMusicUI(false);
      if (musicToggle) {
        musicToggle.classList.add("is-unavailable");
        musicToggle.title = "Add assets/music/music.mp3 to enable background music";
        musicToggle.setAttribute(
          "aria-label",
          "Music file not found. Add assets/music/music.mp3 to enable."
        );
      }
    });
  }

  function setMusicUI(playing) {
    if (!musicToggle) return;
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicToggle.setAttribute(
      "aria-label",
      playing ? "Pause background music" : "Play background music"
    );
    musicToggle.title = playing ? "Pause music" : "Play soft instrumental music";
    try {
      sessionStorage.setItem(SESSION_MUSIC_KEY, playing ? "1" : "0");
    } catch (_) {
      // ignore storage errors in private mode
    }
  }

  async function tryPlayMusic() {
    if (!musicAvailable || !audio) return false;
    ensureAudioSrc();
    try {
      await audio.play();
      setMusicUI(true);
      return true;
    } catch (_) {
      setMusicUI(false);
      return false;
    }
  }

  function pauseMusic() {
    if (!audio) return;
    audio.pause();
    setMusicUI(false);
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", () => {
      if (!audio || audio.paused) {
        tryPlayMusic();
      } else {
        pauseMusic();
      }
    });
  }

  /* ------------------------------------------------------------------
     3. Intro Overlay Gate
     ------------------------------------------------------------------ */
  const introOverlay = document.getElementById("introOverlay");
  const openInviteBtn = document.getElementById("openInviteBtn");

  function openInvitation() {
    if (!introOverlay || introOverlay.classList.contains("is-dismissed")) return;
    introOverlay.classList.add("is-dismissed");
    introOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("intro-locked");

    // Start music only on explicit user gesture, and never auto-start under reduced motion
    const prevChoice = (() => {
      try {
        return sessionStorage.getItem(SESSION_MUSIC_KEY);
      } catch (_) {
        return null;
      }
    })();

    if (musicAvailable && !prefersReducedMotion && prevChoice !== "0") {
      tryPlayMusic();
    }

    // Trigger choreographed hero reveal gently after overlay starts lifting
    setTimeout(() => {
      const heroCard = document.querySelector(".hero-card");
      if (heroCard) {
        heroCard.classList.add("is-visible");
        heroCard.classList.add("is-opened");
      }
      moveNavIndicator(document.querySelector(".nav-link.is-active"));
    }, 160);

    // Move keyboard focus safely to main content
    const main = document.getElementById("home");
    if (main) {
      main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
    }
  }

  if (introOverlay) {
    introOverlay.addEventListener("click", openInvitation);
    introOverlay.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openInvitation();
      }
    });
  }

  /* ------------------------------------------------------------------
     4. Reveal Observer (IntersectionObserver, zero library cost)
     ------------------------------------------------------------------ */
  function initReveals() {
    const items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          // Hero waits for intro tap
          if (entry.target.classList.contains("hero-card") && document.body.classList.contains("intro-locked")) {
            return;
          }
          entry.target.classList.add("is-visible");
          if (entry.target.hasAttribute("data-parallax")) {
            const delayMs = parseFloat(entry.target.style.getPropertyValue("--reveal-delay")) || 0;
            setTimeout(() => {
              entry.target.classList.add("is-parallax-ready");
            }, 900 + delayMs);
          }
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------
     5. Scroll Progress Hairline, Active Pill Nav & Subtle Parallax
     ------------------------------------------------------------------ */
  const progressBar = document.getElementById("scrollProgressBar");
  const pillNav = document.getElementById("pillNav");
  const navIndicator = document.getElementById("navIndicator");
  const bokehField = document.getElementById("bokehField");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const navSections = navLinks
    .map((link) => document.getElementById(link.getAttribute("data-section")))
    .filter(Boolean);

  function moveNavIndicator(activeLink, instant) {
    if (!pillNav || !navIndicator || !activeLink) return;
    const width = activeLink.offsetWidth;
    const left = activeLink.offsetLeft;
    if (!width) return;
    if (instant) {
      navIndicator.classList.add("is-instant");
    }
    pillNav.classList.add("has-indicator");
    navIndicator.style.width = `${width}px`;
    navIndicator.style.transform = `translate3d(${left}px, 0, 0)`;
    navIndicator.classList.add("is-ready");
    if (instant) {
      void navIndicator.offsetWidth;
      navIndicator.classList.remove("is-instant");
    }
  }

  // Interactive cursor-light sheen on glass cards (desktop pointers only)
  if (!prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".glass-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", `${x.toFixed(1)}%`);
        card.style.setProperty("--my", `${y.toFixed(1)}%`);
      }, { passive: true });
    });
  }

  let ticking = false;
  let lastActiveId = "";

  function updateScrollEffects() {
    ticking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    // Subtle scroll-linked depth drift on the bokeh particle field
    if (bokehField && !prefersReducedMotion) {
      const bokehShift = Math.min(60, scrollTop * 0.045);
      bokehField.style.transform = `translate3d(0, ${(-bokehShift).toFixed(2)}px, 0)`;
    }

    // Active section highlight (with bottom-of-page fallback for final section)
    const isNearBottom = scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 24;
    const probe = scrollTop + window.innerHeight * 0.34;
    let activeId = navSections[0]?.id || "home";
    if (isNearBottom && navSections.length > 0) {
      activeId = navSections[navSections.length - 1].id;
    } else {
      for (const sec of navSections) {
        if (sec.offsetTop <= probe) {
          activeId = sec.id;
        }
      }
    }
    let activeEl = null;
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("data-section") === activeId;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        activeEl = link;
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    if (activeEl && activeId !== lastActiveId) {
      const isFirstSync = lastActiveId === "";
      lastActiveId = activeId;
      moveNavIndicator(activeEl, isFirstSync);
    }

    // Subtle GPU transform parallax on couple photo frames (desktop & non-reduced-motion)
    if (!prefersReducedMotion && window.innerWidth >= 720) {
      const vh = window.innerHeight;
      document.querySelectorAll("[data-parallax].is-parallax-ready").forEach((el) => {
        const factor = parseFloat(el.getAttribute("data-parallax")) || 0;
        const rect = el.getBoundingClientRect();
        const offsetFromCenter = rect.top + rect.height / 2 - vh / 2;
        const shift = Math.max(-28, Math.min(28, offsetFromCenter * factor));
        el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
      });
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    lastActiveId = "";
    onScroll();
  }, { passive: true });

  /* ------------------------------------------------------------------
     6. Live IST Countdown to 17 January 2027, 6:00 PM IST
     ------------------------------------------------------------------ */
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMinutes = document.getElementById("cdMinutes");
  const cdSeconds = document.getElementById("cdSeconds");
  const cdNote = document.getElementById("countdownNote");

  const targetMs = new Date(cfg.event?.startISO || "2027-01-17T18:00:00+05:30").getTime();

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function setCountdownValue(el, nextText) {
    if (!el || el.textContent === nextText) return;
    const hadPrevious = el.textContent !== "—" && el.textContent !== "";
    el.textContent = nextText;
    if (hadPrevious && !prefersReducedMotion) {
      el.classList.remove("cd-tick");
      void el.offsetWidth;
      el.classList.add("cd-tick");
    }
  }

  function tickCountdown() {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      setCountdownValue(cdDays, "00");
      setCountdownValue(cdHours, "00");
      setCountdownValue(cdMinutes, "00");
      setCountdownValue(cdSeconds, "00");
      if (cdNote) cdNote.textContent = "The celebration is here";
      return false;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    setCountdownValue(cdDays, String(days));
    setCountdownValue(cdHours, pad(hours));
    setCountdownValue(cdMinutes, pad(mins));
    setCountdownValue(cdSeconds, pad(secs));
    return true;
  }

  /* ------------------------------------------------------------------
     7. Add to Calendar (.ics RFC 5545 generator + Google Calendar URL)
     ------------------------------------------------------------------ */
  function toLocalStampIST(isoString) {
    // Expects +05:30 ISO like "2027-01-17T18:00:00+05:30"
    const match = String(isoString).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/);
    if (match) {
      return `${match[1]}${match[2]}${match[3]}T${match[4]}${match[5]}${match[6]}`;
    }
    const d = new Date(isoString);
    return d.toISOString().replace(/[-:]/g, "").slice(0, 15);
  }

  function escapeIcsText(str) {
    return String(str || "")
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function buildEventDetailsText() {
    const ev = cfg.event || {};
    const venue = cfg.venue || {};
    const lines = [
      `${ev.introLine || "Garg Family invites"} you to celebrate the ${ev.title || "Ring Ceremony"} of ${ev.couple || "Ayushi & Aman"}.`,
      "",
      `${ev.bride?.name || "Ayushi"} — ${ev.bride?.relation || ""}`.trim(),
      `${ev.groom?.name || "Aman"} — ${ev.groom?.relation || ""}`.trim(),
      "",
      `Time: ${ev.displayTime || "6:00 PM onwards"}`,
      venue.directionsUrl ? `Directions: ${venue.directionsUrl}` : "",
      cfg.siteUrl ? `Invitation: ${cfg.siteUrl}` : "",
    ].filter((l, i, arr) => !(l === "" && arr[i - 1] === ""));
    return lines.join("\n").trim();
  }

  function buildGoogleCalendarUrl() {
    const ev = cfg.event || {};
    const venue = cfg.venue || {};
    const start = toLocalStampIST(ev.startISO || "2027-01-17T18:00:00+05:30");
    const end = toLocalStampIST(ev.endISO || "2027-01-17T22:00:00+05:30");
    const title = `${ev.couple || "Ayushi & Aman"} — ${ev.title || "Ring Ceremony"}`;
    const location = [venue.name, venue.address].filter(Boolean).join(", ");
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: `${start}/${end}`,
      ctz: ev.timezone || "Asia/Kolkata",
      details: buildEventDetailsText(),
      location,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function downloadIcsFile() {
    const ev = cfg.event || {};
    const venue = cfg.venue || {};
    const tz = ev.timezone || "Asia/Kolkata";
    const start = toLocalStampIST(ev.startISO || "2027-01-17T18:00:00+05:30");
    const end = toLocalStampIST(ev.endISO || "2027-01-17T22:00:00+05:30");
    const dtStamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const title = `${ev.couple || "Ayushi & Aman"} — ${ev.title || "Ring Ceremony"}`;
    const location = [venue.name, venue.address].filter(Boolean).join(", ");

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Garg Family//Ayushi and Aman Ring Ceremony//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VTIMEZONE",
      `TZID:${tz}`,
      `X-LIC-LOCATION:${tz}`,
      "BEGIN:STANDARD",
      "TZOFFSETFROM:+0530",
      "TZOFFSETTO:+0530",
      "TZNAME:IST",
      "DTSTART:19700101T000000",
      "END:STANDARD",
      "END:VTIMEZONE",
      "BEGIN:VEVENT",
      `UID:ayushi-aman-ring-ceremony-${start}@gargfamily.invite`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;TZID=${tz}:${start}`,
      `DTEND;TZID=${tz}:${end}`,
      `SUMMARY:${escapeIcsText(title)}`,
      `DESCRIPTION:${escapeIcsText(buildEventDetailsText())}`,
      `LOCATION:${escapeIcsText(location)}`,
      venue.directionsUrl ? `URL:${venue.directionsUrl}` : "",
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .filter(Boolean)
      .join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ayushi-aman-ring-ceremony.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const calBtn = document.getElementById("calendarMenuBtn");
  const calOpts = document.getElementById("calendarOptions");
  const icsBtn = document.getElementById("downloadIcsBtn");

  if (calBtn && calOpts) {
    calBtn.addEventListener("click", () => {
      const willOpen = calOpts.hidden;
      calOpts.hidden = !willOpen;
      calBtn.setAttribute("aria-expanded", String(willOpen));
    });
  }

  if (icsBtn) {
    icsBtn.addEventListener("click", downloadIcsFile);
  }

  /* ------------------------------------------------------------------
     8. Inline Couple Sticker — Pause When Out of View & Respect Reduced Motion
     ------------------------------------------------------------------ */
  function initCoupleSticker() {
    const sticker = document.getElementById("coupleSticker");
    if (!sticker) return;

    if (prefersReducedMotion) {
      sticker.classList.add("is-paused");
      return;
    }

    if (!("IntersectionObserver" in window)) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          sticker.classList.toggle("is-paused", !entry.isIntersecting);
        });
      },
      { threshold: 0.05, rootMargin: "80px 0px" }
    );
    obs.observe(sticker);
  }

  /* ------------------------------------------------------------------
     9. Theme Switcher (Light / Dark / Colorful) with localStorage persistence
     ------------------------------------------------------------------ */
  function initThemeSwitcher() {
    const STORAGE_KEY = "aa_invite_theme";
    const THEME_META = {
      light: { color: "#F6F7F3", scheme: "light" },
      dark: { color: "#0E1311", scheme: "dark" },
      colorful: { color: "#FDF7F5", scheme: "light" },
    };

    const dock = document.getElementById("themeDock");
    const toggle = document.getElementById("themeToggle");
    const popover = document.getElementById("themePopover");
    const options = Array.from(document.querySelectorAll("[data-theme-choice]"));
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (!toggle || !popover || !options.length) return;

    function applyTheme(theme, persist) {
      const next = Object.prototype.hasOwnProperty.call(THEME_META, theme) ? theme : "light";
      document.documentElement.setAttribute("data-theme", next);
      if (metaTheme) metaTheme.setAttribute("content", THEME_META[next].color);
      if (metaScheme) metaScheme.setAttribute("content", THEME_META[next].scheme);
      options.forEach((btn) => {
        const isCurrent = btn.getAttribute("data-theme-choice") === next;
        btn.setAttribute("aria-checked", String(isCurrent));
      });
      if (persist) {
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch (_) {
          // ignore storage errors in private mode
        }
      }
      // Keep sliding nav indicator aligned
      moveNavIndicator(document.querySelector(".nav-link.is-active"), true);
    }

    function setOpen(open) {
      popover.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    }

    // Initialize from pre-paint attribute or default light
    const initial = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(initial, false);

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(popover.hidden);
    });

    options.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(btn.getAttribute("data-theme-choice"), true);
        setOpen(false);
        toggle.focus();
      });
    });

    document.addEventListener("click", (e) => {
      if (!popover.hidden && dock && !dock.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !popover.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
     Init
     ------------------------------------------------------------------ */
  hydrateFromConfig();
  initReveals();
  initCoupleSticker();
  initThemeSwitcher();
  updateScrollEffects();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      moveNavIndicator(document.querySelector(".nav-link.is-active"));
    });
  }

  if (tickCountdown()) {
    setInterval(tickCountdown, 1000);
  }
})();
