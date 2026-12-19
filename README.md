# Ayushi & Aman — Ring Ceremony Digital Invitation

A minimalist, glassmorphism single-page engagement invitation built for mobile-first WhatsApp sharing. Pure HTML, CSS, and vanilla JavaScript — no frameworks, no build step, zero animation libraries.

## Quick Customization (edit `config.js` only)

Everything you might want to swap lives in [`config.js`](config.js):

1. **Couple Photos**
   - Export 1–2 portraits as compressed **WebP** (or AVIF/JPG), roughly `1200 × 1500 px` (4:5 ratio), under `~300 KB` each.
   - Drop them into `assets/photos/` (e.g., `couple-1.webp`, `couple-2.webp`).
   - Update `photos` in `config.js`. Using only 1 photo? Delete the second object from `photos` and the layout automatically centers cleanly.

2. **Background Music**
   - Place a licensed soft instrumental MP3 at `assets/music/music.mp3` (recommended: 96–128 kbps, ~1–2 MB looped).
   - See `assets/music/README.txt` for verified CC0 / Public Domain piano options from Wikimedia Commons and Pixabay.
   - If you use a CC BY track, add credit to `music.attribution` in `config.js`.
   - To hide the music button completely, set `music.enabled: false`.

3. **RSVP WhatsApp Button**
   - Open `config.js` → `rsvp`:
     - Replace `"91XXXXXXXXXX"` with digits only including country code (e.g., `"919876543210"`).
     - Set `isPlaceholder: false` so the small reminder note disappears.
     - Or set `enabled: false` to remove the button entirely.

4. **Venue Map Embed & Directions**
   - Open `https://maps.app.goo.gl/ZnN8dDv5oktCWCw46` in your browser and confirm the exact pin name and street address.
   - Click **Share → Embed a map → Copy HTML**, extract the `src="https://www.google.com/maps/embed?..."` URL, and paste it into `venue.embedUrl` in `config.js`.
   - Update `venue.address` if the pin displays a slightly different street/plot line, and update `invite.ics` to match.
   - To remove the metro note, set `venue.travelNote: ""`.

5. **WhatsApp Link Preview (Open Graph Tags)**
   - After deploying to your HTTPS domain, open `index.html` and replace all three occurrences of `https://YOUR-DOMAIN.com` with your live URL.
   - Test your live URL in the [Meta Sharing Debugger](https://developers.facebook.com/tools/debug/) and click **Scrape Again** before sharing on WhatsApp.

6. **Local Preview**
   ```bash
   python3 -m http.server 8000
   ```
   Open `http://localhost:8000` in your browser (or your phone on the same Wi-Fi using your Mac's local IP).

## Free Static Hosting & Custom Domain

### Option A: Netlify (fastest drag-and-drop)
1. Go to [app.netlify.com](https://app.netlify.com) and sign in.
2. Drag the `ayushi-aman-ring-ceremony` folder into **Sites → Add new site → Deploy manually** (or connect a Git repo).
3. You immediately get an `https://<name>.netlify.app` link with free automatic HTTPS.
4. **Custom domain:** Site configuration → **Domain management → Add a domain** → follow the DNS instructions (usually an `A` record pointing to `75.2.60.5` for apex domain, or a `CNAME` to `<name>.netlify.app` for subdomains like `invite.yourdomain.com`). Free Let's Encrypt SSL provisions automatically.

### Option B: Vercel (free Hobby tier — personal events allowed)
1. Push this folder to a GitHub repo.
2. Go to [vercel.com/new](https://vercel.com/new), import the repo, set Framework Preset to **Other**, leave Build Command empty, and deploy.
3. **Custom domain:** Project Settings → **Domains → Add** → configure the `A` / `CNAME` records shown at your registrar. Free SSL is automatic.

### Option C: GitHub Pages
1. Push this folder's contents to the root of a public GitHub repo (e.g., `ayushi-aman-invite`).
2. Repo **Settings → Pages → Build and deployment → Deploy from a branch** → select `main` / `/ (root)`.
3. **Custom domain:** Enter your domain in **Pages → Custom domain**, enable **Enforce HTTPS**, and point your DNS `CNAME` (for subdomain) or `A` records (`185.199.108.153`, `.109.153`, `.110.153`, `.111.153`) at GitHub.
