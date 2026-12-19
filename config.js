/**
 * Ayushi & Aman — Ring Ceremony Configuration
 * -------------------------------------------
 * Edit ONLY this file to update photos, music, RSVP WhatsApp number,
 * venue details, or calendar settings. Every change updates the page
 * automatically without touching HTML or CSS.
 */
window.INVITE_CONFIG = {
  event: {
    introLine: "Garg Family invites",
    title: "Ring Ceremony",
    couple: "Ayushi & Aman",
    bride: {
      name: "Ayushi",
      relation: "D/o Mrs. Rachna Garg & Mr. Amit Garg",
    },
    groom: {
      name: "Aman",
      relation: "S/o Mrs. Meena Aggarwal & Mr. Mukesh Aggarwal",
    },
    // ISO 8601 timestamp with explicit IST (+05:30) offset
    startISO: "2027-01-17T18:00:00+05:30",
    // Used for .ics & Google Calendar end time (default: 4 hours)
    endISO: "2027-01-17T22:00:00+05:30",
    displayDay: "Sunday",
    displayDate: "17 January 2027",
    displayTime: "6:00 PM onwards",
    signOff: "Garg Family",
    timezone: "Asia/Kolkata",
  },

  venue: {
    name: "Golden Star, Japanese Park",
    // Cross-referenced from venue directories for Golden Star Banquets, Rohini.
    // VERIFY against your exact Google Maps pin before sharing:
    address: "Rohini Depot-II, Sector 12, Rohini, New Delhi, Delhi 110085",
    // Exact Google Maps short link provided by the host (used for "Get directions")
    directionsUrl: "https://maps.app.goo.gl/ZnN8dDv5oktCWCw46",
    // Map embed URL — replace with your exact Google Maps "Share -> Embed a map" iframe src
    // after opening https://maps.app.goo.gl/ZnN8dDv5oktCWCw46 in a browser for the exact pin.
    embedUrl:
      "https://maps.google.com/maps?q=Golden+Star+Banquets+Sector+12+Rohini+Japanese+Park+New+Delhi+110085&t=&z=15&ie=UTF8&iwloc=&output=embed",
    // Leave empty ("") to hide this note if you prefer.
    travelNote: "Nearest metro: Rohini West (Red Line), Japanese Park side.",
  },

  // Couple photos: drop compressed WebP/AVIF/JPG files into assets/photos/
  // and update the `src` values below.
  photos: [
    {
      src: "assets/photos/couple-1.svg",
      alt: "Ayushi and Aman — placeholder portrait frame awaiting couple photograph",
      caption: "Ayushi & Aman",
      // Optional fallback format note in README.md
    },
    {
      src: "assets/photos/couple-2.svg",
      alt: "Ayushi and Aman — secondary placeholder portrait frame",
      caption: "Together, beginning forever",
    },
  ],

  // Background music: drop a licensed soft instrumental MP3 at assets/music/music.mp3
  // See assets/music/README.txt for free CC0 / Public Domain sources.
  music: {
    enabled: true,
    src: "assets/music/music.mp3",
    title: "Soft Instrumental Piano",
    // Subtle credit shown only as accessible title/aria tooltip if desired
    attribution: "",
    defaultVolume: 0.42,
  },

  // Optional RSVP button on the closing section.
  // Set `enabled: false` to hide the button completely.
  // REPLACE ME: Enter digits only with country code (e.g., "919876543210").
  rsvp: {
    enabled: true,
    whatsappNumber: "91XXXXXXXXXX", // <-- REPLACE ME
    label: "RSVP on WhatsApp",
    message:
      "Hello Garg Family! We would be delighted to join Ayushi & Aman's Ring Ceremony on Sunday, 17 January 2027.",
    isPlaceholder: true, // Set to false after replacing the number above
  },

  // Public URL used in generated calendar descriptions
  siteUrl: "https://piyushgoel2808.github.io/ayushi-aman-ring-ceremony/",
};
