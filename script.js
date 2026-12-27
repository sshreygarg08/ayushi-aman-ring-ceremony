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

        const bow = document.createElement("img");
        bow.className = "photo-frame__bow";
        bow.src = "assets/decor/bow-sheer.webp";
        bow.alt = "";
        bow.setAttribute("aria-hidden", "true");
        bow.width = 400;
        bow.height = 267;
        bow.loading = "lazy";
        bow.decoding = "async";
        figure.appendChild(bow);

        const lace = document.createElement("img");
        lace.className = "photo-frame__lace";
        lace.src = "assets/decor/lace-side.webp";
        lace.alt = "";
        lace.setAttribute("aria-hidden", "true");
        lace.width = 420;
        lace.height = 157;
        lace.loading = "lazy";
        lace.decoding = "async";
        figure.appendChild(lace);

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
    const envLink = document.getElementById("closingEnvelopeLink");
    const rsvp = cfg.rsvp || {};

    if (rsvpWrap) {
      if (!rsvp.enabled) {
        rsvpWrap.hidden = true;
        if (envLink) envLink.hidden = true;
      } else if (rsvpBtn) {
        const cleanPhone = String(rsvp.whatsappNumber || "").replace(/[^\d]/g, "");
        const msg = encodeURIComponent(rsvp.message || "");
        const waHref = cleanPhone
          ? `https://wa.me/${cleanPhone}?text=${msg}`
          : "#closing";
        rsvpBtn.href = waHref;
        if (envLink) envLink.href = waHref;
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
    audio.preload = "auto";
    audio.src = cfg.music.src;
    audio.volume = typeof cfg.music.defaultVolume === "number" ? cfg.music.defaultVolume : 0.42;
    audio.load();
    musicLoaded = true;

    audio.addEventListener("error", () => {
      musicAvailable = false;
      setMusicUI(false, false);
      if (musicToggle) {
        musicToggle.classList.remove("is-waiting");
        musicToggle.classList.add("is-unavailable");
        musicToggle.title = "Add assets/music/music.mp3 to enable background music";
        musicToggle.setAttribute(
          "aria-label",
          "Music file not found. Add assets/music/music.mp3 to enable."
        );
      }
    });
  }

  let userPausedMusic = false;
  let deferredUnlockBound = false;

  function setMusicUI(playing, persistUserChoice = false) {
    if (!musicToggle) return;
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.classList.toggle("is-waiting", !playing && !userPausedMusic && musicAvailable);
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicToggle.setAttribute(
      "aria-label",
      playing ? "Pause background music" : "Play background music"
    );
    musicToggle.title = playing ? "Pause music" : "Tap to play music";
    if (persistUserChoice) {
      try {
        sessionStorage.setItem(SESSION_MUSIC_KEY, playing ? "1" : "0");
      } catch (_) {
        // ignore storage errors in private mode
      }
    }
  }

  async function tryPlayMusic(fromUser = false) {
    if (!musicAvailable || !audio) return false;
    if (userPausedMusic && !fromUser) return false;
    ensureAudioSrc();
    try {
      await audio.play();
      userPausedMusic = false;
      setMusicUI(true, true);
      return true;
    } catch (_) {
      // Do NOT record a user-pause when browser autoplay policy blocks playback
      setMusicUI(false, false);
      return false;
    }
  }

  function pauseMusic() {
    if (!audio) return;
    userPausedMusic = true;
    audio.pause();
    setMusicUI(false, true);
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", () => {
      if (!audio || audio.paused) {
        tryPlayMusic(true);
      } else {
        pauseMusic();
      }
    });
  }

  /* ------------------------------------------------------------------
     3. Intro Overlay Gate (Wait for tap so music plays reliably + gentle auto-scroll)
     ------------------------------------------------------------------ */
  const introOverlay = document.getElementById("introOverlay");
  const AUTO_SCROLL_DELAY_MS = 2800;
  const AUTO_SCROLL_SPEED_PX = 42; // gentle, relaxed reading pace (px/sec)

  let autoScrollDelayTimer = null;
  let autoScrollRaf = null;
  let autoScrollActive = false;
  let autoScrollCancelled = false;

  function stopAutoScroll() {
    autoScrollCancelled = true;
    autoScrollActive = false;
    if (autoScrollDelayTimer) {
      window.clearTimeout(autoScrollDelayTimer);
      autoScrollDelayTimer = null;
    }
    if (autoScrollRaf) {
      window.cancelAnimationFrame(autoScrollRaf);
      autoScrollRaf = null;
    }
  }

  function startAutoScroll() {
    if (prefersReducedMotion || autoScrollCancelled || autoScrollActive) return;
    autoScrollActive = true;
    let lastTs = performance.now();

    function step(ts) {
      if (!autoScrollActive || autoScrollCancelled) return;
      const dt = Math.min(0.064, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (window.scrollY >= maxScroll - 2) {
        stopAutoScroll();
        return;
      }
      window.scrollBy({ top: AUTO_SCROLL_SPEED_PX * dt, behavior: "instant" });
      autoScrollRaf = window.requestAnimationFrame(step);
    }

    autoScrollRaf = window.requestAnimationFrame(step);
  }

  // Cancel auto-scroll the very instant the user interacts so it never fights them
  const cancelAutoEvents = ["wheel", "touchstart", "pointerdown", "keydown"];
  cancelAutoEvents.forEach((evtName) => {
    window.addEventListener(
      evtName,
      (ev) => {
        if (evtName === "keydown") {
          const keys = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"];
          if (!keys.includes(ev.key)) return;
        }
        // Only cancel after intro has opened so tapping the intro itself still starts the tour
        if (!document.body.classList.contains("intro-locked")) {
          stopAutoScroll();
        }
      },
      { passive: true }
    );
  });

  // Keep trying to start music on the very first trusted gesture (click/touchend for iOS Safari)
  function bindDeferredMusicUnlock() {
    if (deferredUnlockBound) return;
    deferredUnlockBound = true;
    const events = ["click", "touchend", "pointerdown", "keydown"];
    const cleanup = () => {
      deferredUnlockBound = false;
      events.forEach((evt) => document.removeEventListener(evt, unlock, true));
    };
    const unlock = (ev) => {
      if (ev.target && ev.target.closest && ev.target.closest("#musicToggle")) return;
      if (userPausedMusic || !musicAvailable || !audio) {
        cleanup();
        return;
      }
      if (!audio.paused) {
        cleanup();
        return;
      }
      tryPlayMusic(false).then((started) => {
        if (started) cleanup();
      });
    };
    events.forEach((evt) => document.addEventListener(evt, unlock, true));
  }

  // Preload immediately and try starting music on load; if blocked by browser, unlock on first gesture
  if (musicAvailable && !userPausedMusic) {
    ensureAudioSrc();
    tryPlayMusic(false).then((started) => {
      if (!started) bindDeferredMusicUnlock();
    });
  }

  function openInvitation() {
    if (!introOverlay || introOverlay.classList.contains("is-dismissed")) return;
    introOverlay.classList.add("is-dismissed");
    introOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("intro-locked");

    // Start music directly inside the user tap gesture (100% reliable on iOS/Android/WhatsApp!)
    if (musicAvailable && !userPausedMusic && audio && audio.paused) {
      tryPlayMusic(true).then((started) => {
        if (!started) bindDeferredMusicUnlock();
      });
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

    // Begin gentle auto-scroll tour after giving guest a calm moment on the Hero card
    if (!prefersReducedMotion && !autoScrollCancelled) {
      autoScrollDelayTimer = window.setTimeout(startAutoScroll, AUTO_SCROLL_DELAY_MS);
    }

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
  const scrollRings = document.getElementById("scrollRings");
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

    // Continuous scroll-linked interlocking rings storytelling journey (0% -> 100%)
    if (scrollRings && !prefersReducedMotion) {
      // Smooth S-curve waypoints: [progress, xVw, yVh, rotDeg, scale, opacity]
      const stops = [
        [0.00,   0, -18,   0, 1.10, 0.24], // Hero: whisper behind embroidered arch
        [0.18,  26,  -8,  14, 0.90, 0.26], // Note: glides right behind bokeh, clear of proposal art
        [0.38, -28,   4, -14, 0.94, 0.28], // Families: sweeps left behind glass cards
        [0.56,  28,   0,  11, 0.92, 0.28], // Couple: drifts right behind portrait frames
        [0.74, -26,   8, -10, 0.88, 0.24], // Date: gently left behind pearl medallion
        [0.88,  24,  -6,   8, 0.86, 0.24], // Venue: glides right
        [1.00,   0, -12,   0, 1.00, 0.30], // Closing: settles symmetrically behind AA keepsake
      ];
      let s0 = stops[0];
      let s1 = stops[stops.length - 1];
      for (let i = 0; i < stops.length - 1; i++) {
        if (progress >= stops[i][0] && progress <= stops[i + 1][0]) {
          s0 = stops[i];
          s1 = stops[i + 1];
          break;
        }
      }
      const span = Math.max(0.0001, s1[0] - s0[0]);
      const localT = (progress - s0[0]) / span;
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * localT);
      const rx = s0[1] + (s1[1] - s0[1]) * eased;
      const ry = s0[2] + (s1[2] - s0[2]) * eased;
      const rot = s0[3] + (s1[3] - s0[3]) * eased;
      const sc = s0[4] + (s1[4] - s0[4]) * eased;
      const op = s0[5] + (s1[5] - s0[5]) * eased;
      scrollRings.style.transform = `translate3d(${rx.toFixed(2)}vw, ${ry.toFixed(2)}vh, 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      scrollRings.style.opacity = op.toFixed(3);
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
     8. Framed 2D Storybook Scene — Play on View, Respect Reduced Motion
     ------------------------------------------------------------------ */
  function initStorybookScene() {
    const stage = document.getElementById("storybookStage");
    const video = document.getElementById("storybookVideo");
    if (!stage) return;

    if (prefersReducedMotion) {
      stage.classList.add("is-paused");
      if (video) {
        video.pause();
        video.removeAttribute("autoplay");
      }
      return;
    }

    if (!video) return;
    video.muted = true;
    video.playsInline = true;

    const tryPlay = () => {
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // Poster fallback remains crisp if browser blocks playback
        });
      }
    };

    if (!("IntersectionObserver" in window)) {
      tryPlay();
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            stage.classList.remove("is-paused");
            tryPlay();
          } else {
            stage.classList.add("is-paused");
            video.pause();
          }
        });
      },
      { threshold: 0.12, rootMargin: "120px 0px" }
    );
    obs.observe(stage);
  }

  /* ------------------------------------------------------------------
     9. Living Atmosphere — Continuous Seamless Morph: Ivory → Bloom → Midnight
     ------------------------------------------------------------------ */
  function initLivingAtmosphere() {
    if (prefersReducedMotion) return;

    const CYCLE_MS = 42000; // 42s gentle full cycle (~14s per mood)
    const UPDATE_INTERVAL_MS = 50; // ~20fps smooth CSS-var blend with tiny CPU cost
    const rootStyle = document.documentElement.style;
    const metaTheme = document.querySelector('meta[name="theme-color"]');

    // Each stop holds [r, g, b, a] arrays so every gradient & tint glides continuously
    const MOODS = [
      // 0: Ivory & Sage (Default sunlit morning)
      {
        ivory: [246, 247, 243, 1],
        ink: [20, 24, 22, 1],
        inkMuted: [67, 76, 70, 1],
        inkSubtle: [84, 94, 88, 1],
        sageDeep: [59, 82, 66, 1],
        champagne: [201, 188, 166, 1],
        bgG1: [186, 209, 173, 0.86],
        bgG2: [190, 201, 238, 0.86],
        bgG3: [194, 211, 182, 0.72],
        bgG4: [214, 202, 181, 0.28],
        orb1A: [162, 190, 148, 0.82],
        orb1B: [203, 219, 193, 0.34],
        orb2A: [176, 189, 234, 0.86],
        orb2B: [208, 215, 240, 0.36],
        orb3A: [170, 196, 156, 0.78],
        orb3B: [209, 223, 200, 0.32],
        orb4A: [209, 192, 162, 0.52],
        orb4B: [209, 192, 162, 0.16],
        veilA: [255, 255, 255, 0.42],
        veilB: [220, 226, 244, 0.28],
        navMistTop: [246, 247, 243, 0.78],
        navMistMid: [246, 247, 243, 0.28],
        glassGrad1: [255, 255, 255, 0.62],
        glassGrad2: [255, 255, 255, 0.34],
        glassGrad3: [232, 236, 246, 0.38],
        glassBase: [255, 255, 255, 0.14],
        glassNav1: [255, 255, 255, 0.78],
        glassNav2: [255, 255, 255, 0.56],
        glassRim: [255, 255, 255, 0.88],
        glassRing: [59, 82, 66, 0.08],
        glassInTop: [255, 255, 255, 0.98],
        glassInBot: [201, 188, 166, 0.28],
        glassDrop: [20, 24, 22, 0.14],
        bevelBorder: [201, 188, 166, 0.34],
        bevelIn: [255, 255, 255, 0.72],
        pillBg: [20, 24, 22, 1],
        pillInk: [246, 247, 243, 1],
        btnBg: [20, 24, 22, 1],
        btnInk: [246, 247, 243, 1],
        btnGlassBg: [255, 255, 255, 0.72],
        btnGlassBorder: [59, 82, 66, 0.2],
        tile1: [255, 255, 255, 0.68],
        tile2: [255, 255, 255, 0.34],
        tileBorder: [255, 255, 255, 0.85],
        bokehOpacity: 0.92,
        grainOpacity: 0.028,
        mapInvert: 0,
        stickerGlow: 0,
      },
      // 1: Bloom (Pastel rose-blush, peach, mint & sky-lavender)
      {
        ivory: [253, 247, 245, 1],
        ink: [39, 23, 34, 1],
        inkMuted: [86, 58, 77, 1],
        inkSubtle: [110, 79, 99, 1],
        sageDeep: [141, 60, 92, 1],
        champagne: [224, 167, 143, 1],
        bgG1: [246, 189, 211, 0.85],
        bgG2: [190, 200, 250, 0.86],
        bgG3: [182, 228, 198, 0.78],
        bgG4: [253, 212, 168, 0.72],
        orb1A: [244, 162, 194, 0.78],
        orb1B: [248, 198, 216, 0.34],
        orb2A: [164, 178, 248, 0.8],
        orb2B: [202, 208, 252, 0.34],
        orb3A: [146, 216, 178, 0.72],
        orb3B: [188, 232, 206, 0.3],
        orb4A: [252, 196, 134, 0.66],
        orb4B: [253, 220, 182, 0.22],
        veilA: [255, 244, 248, 0.48],
        veilB: [232, 220, 255, 0.32],
        navMistTop: [253, 246, 244, 0.78],
        navMistMid: [253, 246, 244, 0.26],
        glassGrad1: [255, 255, 255, 0.64],
        glassGrad2: [255, 244, 248, 0.36],
        glassGrad3: [234, 236, 255, 0.42],
        glassBase: [255, 255, 255, 0.14],
        glassNav1: [255, 255, 255, 0.8],
        glassNav2: [255, 244, 248, 0.58],
        glassRim: [255, 255, 255, 0.9],
        glassRing: [141, 60, 92, 0.09],
        glassInTop: [255, 255, 255, 0.98],
        glassInBot: [224, 167, 143, 0.32],
        glassDrop: [96, 44, 68, 0.16],
        bevelBorder: [196, 126, 142, 0.32],
        bevelIn: [255, 255, 255, 0.78],
        pillBg: [110, 41, 72, 1],
        pillInk: [255, 249, 246, 1],
        btnBg: [104, 39, 68, 1],
        btnInk: [255, 249, 246, 1],
        btnGlassBg: [255, 250, 252, 0.72],
        btnGlassBorder: [141, 60, 92, 0.22],
        tile1: [255, 255, 255, 0.72],
        tile2: [255, 240, 246, 0.44],
        tileBorder: [255, 255, 255, 0.9],
        bokehOpacity: 0.95,
        grainOpacity: 0.028,
        mapInvert: 0,
        stickerGlow: 0,
      },
      // 2: Midnight (Velvet obsidian-emerald, twilight indigo & champagne)
      {
        ivory: [14, 19, 17, 1],
        ink: [244, 242, 236, 1],
        inkMuted: [204, 211, 206, 1],
        inkSubtle: [173, 184, 177, 1],
        sageDeep: [216, 198, 166, 1],
        champagne: [216, 198, 166, 1],
        bgG1: [44, 72, 56, 0.64],
        bgG2: [54, 62, 108, 0.58],
        bgG3: [36, 58, 46, 0.6],
        bgG4: [168, 140, 96, 0.22],
        orb1A: [64, 108, 82, 0.58],
        orb1B: [40, 68, 52, 0.22],
        orb2A: [94, 104, 168, 0.52],
        orb2B: [56, 64, 112, 0.2],
        orb3A: [58, 96, 74, 0.52],
        orb3B: [36, 58, 46, 0.16],
        orb4A: [216, 192, 144, 0.28],
        orb4B: [196, 170, 122, 0.08],
        veilA: [216, 198, 166, 0.11],
        veilB: [160, 176, 224, 0.09],
        navMistTop: [14, 19, 17, 0.84],
        navMistMid: [14, 19, 17, 0.34],
        glassGrad1: [34, 44, 39, 0.64],
        glassGrad2: [20, 26, 23, 0.46],
        glassGrad3: [28, 32, 48, 0.48],
        glassBase: [18, 24, 21, 0.38],
        glassNav1: [30, 38, 34, 0.78],
        glassNav2: [20, 26, 23, 0.62],
        glassRim: [216, 198, 166, 0.24],
        glassRing: [255, 255, 255, 0.06],
        glassInTop: [255, 255, 255, 0.16],
        glassInBot: [216, 198, 166, 0.14],
        glassDrop: [0, 0, 0, 0.52],
        bevelBorder: [216, 198, 166, 0.24],
        bevelIn: [255, 255, 255, 0.08],
        pillBg: [216, 198, 166, 1],
        pillInk: [18, 23, 20, 1],
        btnBg: [216, 198, 166, 1],
        btnInk: [18, 23, 20, 1],
        btnGlassBg: [255, 255, 255, 0.08],
        btnGlassBorder: [216, 198, 166, 0.28],
        tile1: [255, 255, 255, 0.09],
        tile2: [255, 255, 255, 0.03],
        tileBorder: [216, 198, 166, 0.22],
        bokehOpacity: 0.26,
        grainOpacity: 0.042,
        mapInvert: 0.92,
        stickerGlow: 0.24,
      },
    ];

    const VAR_MAP = [
      ["ivory", "--ivory"],
      ["ink", "--ink"],
      ["inkMuted", "--ink-muted"],
      ["inkSubtle", "--ink-subtle"],
      ["sageDeep", "--sage-deep"],
      ["champagne", "--champagne"],
      ["bgG1", "--bg-g1"],
      ["bgG2", "--bg-g2"],
      ["bgG3", "--bg-g3"],
      ["bgG4", "--bg-g4"],
      ["orb1A", "--orb1-a"],
      ["orb1B", "--orb1-b"],
      ["orb2A", "--orb2-a"],
      ["orb2B", "--orb2-b"],
      ["orb3A", "--orb3-a"],
      ["orb3B", "--orb3-b"],
      ["orb4A", "--orb4-a"],
      ["orb4B", "--orb4-b"],
      ["veilA", "--veil-a"],
      ["veilB", "--veil-b"],
      ["navMistTop", "--nav-mist-top"],
      ["navMistMid", "--nav-mist-mid"],
      ["glassGrad1", "--glass-grad-1"],
      ["glassGrad2", "--glass-grad-2"],
      ["glassGrad3", "--glass-grad-3"],
      ["glassBase", "--glass-base"],
      ["glassNav1", "--glass-nav-1"],
      ["glassNav2", "--glass-nav-2"],
      ["glassRim", "--glass-rim"],
      ["glassRing", "--glass-ring"],
      ["glassInTop", "--glass-in-top"],
      ["glassInBot", "--glass-in-bot"],
      ["glassDrop", "--glass-drop"],
      ["bevelBorder", "--bevel-border"],
      ["bevelIn", "--bevel-in"],
      ["pillBg", "--pill-bg"],
      ["pillInk", "--pill-ink"],
      ["btnBg", "--btn-bg"],
      ["btnInk", "--btn-ink"],
      ["btnGlassBg", "--btn-glass-bg"],
      ["btnGlassBorder", "--btn-glass-border"],
      ["tile1", "--tile-1"],
      ["tile2", "--tile-2"],
      ["tileBorder", "--tile-border"],
    ];

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function rgbaStr(c1, c2, t) {
      const r = Math.round(lerp(c1[0], c2[0], t));
      const g = Math.round(lerp(c1[1], c2[1], t));
      const b = Math.round(lerp(c1[2], c2[2], t));
      const a = lerp(c1[3], c2[3], t);
      return a >= 0.995 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
    }

    function smoothEase(t) {
      return 0.5 - 0.5 * Math.cos(Math.PI * t);
    }

    function clamp01(v) {
      return Math.max(0, Math.min(1, v));
    }

    function smoothstep(edge0, edge1, x) {
      const u = clamp01((x - edge0) / (edge1 - edge0));
      return u * u * (3 - 2 * u);
    }

    // Perceived relative luminance (0 = black, 1 = white)
    function relLum(rgb) {
      const ch = [rgb[0], rgb[1], rgb[2]].map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    }

    // Contrast-safe twilight mapping: when crossing between a light mood and a dark mood,
    // push the background cleanly past muddy mid-gray and flip ink smoothly on the opposite pole.
    const INK_KEYS = new Set(["ink", "inkMuted", "inkSubtle", "pillInk", "btnInk"]);
    const SURFACE_KEYS = new Set(["ivory", "bgG1", "bgG2", "bgG3", "bgG4", "glassGrad1", "glassGrad2", "glassGrad3", "glassBase", "glassNav1", "glassNav2", "navMistTop", "navMistMid", "tile1", "tile2"]);

    let lastMetaAt = 0;

    function applyPhase(phase) {
      const scaled = (((phase % 1) + 1) % 1) * MOODS.length;
      const i0 = Math.floor(scaled) % MOODS.length;
      const i1 = (i0 + 1) % MOODS.length;
      const rawT = scaled - Math.floor(scaled);
      const m0 = MOODS[i0];
      const m1 = MOODS[i1];

      const isPolarityCross = Math.abs(relLum(m0.ivory) - relLum(m1.ivory)) > 0.35;
      // Smooth continuous blend for ambient colors
      let tBg = smoothEase(rawT);
      let tInk = smoothEase(rawT);

      if (isPolarityCross) {
        // Accelerate background gently away from mid-gray right around rawT = 0.5
        // while keeping ink crisp on the high-contrast opposite side!
        const goingDark = relLum(m1.ivory) < relLum(m0.ivory);
        if (goingDark) {
          // Stay airy dusk up to ~0.42, glide briskly into rich deep evening by ~0.58
          tBg = smoothstep(0.12, 0.88, rawT);
          tBg = Math.pow(tBg, 0.82); // dips into deep velvety evening sooner
          // Keep rich dark ink while light, then glide cleanly into ivory once evening hits
          tInk = smoothstep(0.30, 0.44, rawT);
          // Even stronger: slightly darken glass backing during crossing so ivory ink pops effortlessly
        } else {
          // Going light (Midnight → Ivory dawn): stay cozy deep night while ivory ink holds,
          // then bloom swiftly into sunlit morning ivory with dark ink!
          tBg = smoothstep(0.12, 0.88, rawT);
          tBg = Math.pow(tBg, 1.35);
          tInk = smoothstep(0.56, 0.70, rawT);
        }
      }

      for (let k = 0; k < VAR_MAP.length; k++) {
        const [prop, cssVar] = VAR_MAP[k];
        let t = tBg;
        if (INK_KEYS.has(prop)) {
          t = tInk;
        } else if (prop === "pillBg" || prop === "btnBg") {
          // Keep pill & button fills high-contrast opposite their ink
          t = tInk;
        } else if (SURFACE_KEYS.has(prop)) {
          t = tBg;
        }
        rootStyle.setProperty(cssVar, rgbaStr(m0[prop], m1[prop], t));
      }

      // Guarantee crisp, high-contrast ink during EVERY millisecond of light<->dark crossings
      // by actually checking the computed blended glass luminance (impossible to get white-on-white!)
      if (isPolarityCross) {
        const goingDark = relLum(m1.ivory) < relLum(m0.ivory);
        const bell = smoothstep(0.06, 0.28, rawT) * (1 - smoothstep(0.72, 0.94, rawT));
        const mixColor = (baseArr, targetArr, w) => {
          const r = Math.round(lerp(baseArr[0], targetArr[0], w));
          const g = Math.round(lerp(baseArr[1], targetArr[1], w));
          const b = Math.round(lerp(baseArr[2], targetArr[2], w));
          const a = lerp(baseArr[3], targetArr[3], w);
          return a >= 0.995 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
        };
        const computeBlended = (prop, target) => {
          const base = [
            lerp(m0[prop][0], m1[prop][0], INK_KEYS.has(prop) ? tInk : tBg),
            lerp(m0[prop][1], m1[prop][1], INK_KEYS.has(prop) ? tInk : tBg),
            lerp(m0[prop][2], m1[prop][2], INK_KEYS.has(prop) ? tInk : tBg),
            lerp(m0[prop][3], m1[prop][3], INK_KEYS.has(prop) ? tInk : tBg),
          ];
          return [
            Math.round(lerp(base[0], target[0], bell)),
            Math.round(lerp(base[1], target[1], bell)),
            Math.round(lerp(base[2], target[2], bell)),
            lerp(base[3], target[3], bell),
          ];
        };
        const blendVar = (prop, cssVar, target) => {
          const out = computeBlended(prop, target);
          rootStyle.setProperty(cssVar, out[3] >= 0.995 ? `rgb(${out[0]}, ${out[1]}, ${out[2]})` : `rgba(${out[0]}, ${out[1]}, ${out[2]}, ${out[3].toFixed(3)})`);
          return out;
        };

        let glassSample;
        if (goingDark) {
          glassSample = blendVar("glassGrad1", "--glass-grad-1", [20, 26, 28, 0.88]);
          blendVar("glassGrad2", "--glass-grad-2", [15, 20, 22, 0.84]);
          blendVar("glassGrad3", "--glass-grad-3", [20, 24, 38, 0.88]);
          blendVar("glassNav1", "--glass-nav-1", [20, 26, 28, 0.92]);
          blendVar("glassNav2", "--glass-nav-2", [15, 20, 22, 0.86]);
          blendVar("tile1", "--tile-1", [255, 255, 255, 0.14]);
          blendVar("tile2", "--tile-2", [255, 255, 255, 0.06]);
        } else {
          glassSample = blendVar("glassGrad1", "--glass-grad-1", [252, 252, 249, 0.92]);
          blendVar("glassGrad2", "--glass-grad-2", [244, 246, 242, 0.88]);
          blendVar("glassGrad3", "--glass-grad-3", [238, 242, 248, 0.92]);
          blendVar("glassNav1", "--glass-nav-1", [253, 253, 250, 0.94]);
          blendVar("glassNav2", "--glass-nav-2", [246, 247, 244, 0.9]);
          blendVar("tile1", "--tile-1", [255, 255, 255, 0.78]);
          blendVar("tile2", "--tile-2", [255, 255, 255, 0.5]);
        }

        // Composite glassSample over ivory backdrop to get true perceived card luminance
        const bgRgb = [
          lerp(m0.ivory[0], m1.ivory[0], tBg),
          lerp(m0.ivory[1], m1.ivory[1], tBg),
          lerp(m0.ivory[2], m1.ivory[2], tBg),
        ];
        const effRgb = [
          lerp(bgRgb[0], glassSample[0], glassSample[3]),
          lerp(bgRgb[1], glassSample[1], glassSample[3]),
          lerp(bgRgb[2], glassSample[2], glassSample[3]),
        ];
        const useDarkInk = relLum(effRgb) >= 0.42;

        if (useDarkInk) {
          rootStyle.setProperty("--ink", "rgb(20, 24, 22)");
          rootStyle.setProperty("--ink-muted", "rgb(56, 65, 60)");
          rootStyle.setProperty("--ink-subtle", "rgb(74, 84, 78)");
          rootStyle.setProperty("--sage-deep", "rgb(52, 74, 59)");
          rootStyle.setProperty("--pill-bg", "rgb(20, 24, 22)");
          rootStyle.setProperty("--pill-ink", "rgb(246, 247, 243)");
          rootStyle.setProperty("--btn-bg", "rgb(20, 24, 22)");
          rootStyle.setProperty("--btn-ink", "rgb(246, 247, 243)");
        } else {
          rootStyle.setProperty("--ink", "rgb(248, 246, 240)");
          rootStyle.setProperty("--ink-muted", "rgb(222, 226, 222)");
          rootStyle.setProperty("--ink-subtle", "rgb(198, 206, 200)");
          rootStyle.setProperty("--sage-deep", "rgb(232, 212, 174)");
          rootStyle.setProperty("--pill-bg", "rgb(228, 208, 172)");
          rootStyle.setProperty("--pill-ink", "rgb(18, 23, 20)");
          rootStyle.setProperty("--btn-bg", "rgb(228, 208, 172)");
          rootStyle.setProperty("--btn-ink", "rgb(18, 23, 20)");
        }
      }

      const t = tBg;
      const bokeh = lerp(m0.bokehOpacity, m1.bokehOpacity, t);
      const grain = lerp(m0.grainOpacity, m1.grainOpacity, t);
      const mapInv = lerp(m0.mapInvert, m1.mapInvert, t);
      const sGlow = lerp(m0.stickerGlow, m1.stickerGlow, t);

      rootStyle.setProperty("--bokeh-opacity", bokeh.toFixed(3));
      rootStyle.setProperty("--grain-opacity", grain.toFixed(4));
      rootStyle.setProperty(
        "--map-filter",
        mapInv > 0.02
          ? `invert(${mapInv.toFixed(3)}) hue-rotate(${(mapInv * 195).toFixed(1)}deg) saturate(${lerp(0.78, 0.58, t).toFixed(2)}) brightness(${lerp(0.98, 0.92, t).toFixed(2)})`
          : "saturate(0.78) contrast(0.98)"
      );
      rootStyle.setProperty(
        "--sticker-glow",
        sGlow > 0.01 ? `drop-shadow(0 0 22px rgba(216, 198, 166, ${sGlow.toFixed(3)}))` : "none"
      );

      // Gently harmonize progress bar gradient
      rootStyle.setProperty(
        "--progress-grad",
        `linear-gradient(90deg, ${rgbaStr(m0.sageDeep, m1.sageDeep, t)} 0%, ${rgbaStr(m0.champagne, m1.champagne, t)} 62%, ${rgbaStr(m0.bgG2, m1.bgG2, t)} 100%)`
      );

      // Update mobile address-bar color cleanly at ~1 Hz
      const now = performance.now();
      if (metaTheme && now - lastMetaAt > 900) {
        lastMetaAt = now;
        const r = Math.round(lerp(m0.ivory[0], m1.ivory[0], t));
        const g = Math.round(lerp(m0.ivory[1], m1.ivory[1], t));
        const b = Math.round(lerp(m0.ivory[2], m1.ivory[2], t));
        metaTheme.setAttribute("content", `rgb(${r}, ${g}, ${b})`);
      }
    }

    // Optional ?phase=0..1 override for deterministic inspection
    const phaseParam = new URLSearchParams(window.location.search).get("phase");
    if (phaseParam !== null && !Number.isNaN(parseFloat(phaseParam))) {
      applyPhase(parseFloat(phaseParam));
      return;
    }

    const startTime = performance.now();
    let timerId = null;

    function tick() {
      if (document.hidden) return;
      const elapsed = performance.now() - startTime;
      applyPhase(elapsed / CYCLE_MS);
    }

    function start() {
      if (timerId !== null) return;
      tick();
      timerId = window.setInterval(tick, UPDATE_INTERVAL_MS);
    }

    function stop() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });

    start();
  }

  /* ------------------------------------------------------------------
     Init
     ------------------------------------------------------------------ */
  hydrateFromConfig();
  initReveals();
  initStorybookScene();
  initLivingAtmosphere();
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
