BACKGROUND MUSIC SETUP
======================

Place your licensed, soft instrumental MP3 file here as:

    assets/music/music.mp3

Keep the file small (ideally 64–128 kbps mono/stereo, trimmed to 2–3 minutes
and looped seamlessly — roughly 1–2 MB) so it buffers instantly on mobile 4G.

RECOMMENDED FREE, LICENSED OPTIONS (verify the license badge before using):

1. Wikimedia Commons — CC0 / Public Domain Piano Recordings:
   - Erik Satie — Gymnopédie No. 3 (CC0 1.0 Public Domain Dedication):
     https://commons.wikimedia.org/wiki/File:Gymnop%C3%A9die_no.3.ogg
   - Erik Satie — Gymnopédie No. 1 (Public Domain):
     https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1..ogg
   - Claude Debussy — Clair de Lune (Public Domain solo piano):
     https://commons.wikimedia.org/wiki/File:Clair_de_Lune_by_Claude_Debussy_(1905,_piano_solo).opus
   - Frédéric Chopin — Nocturne in E-flat major, Op. 9 No. 2 (CC0 / Musopen PD):
     https://commons.wikimedia.org/wiki/File:Nocturne_in_E_flat_major,_Op._9_no._2.mp3

   If downloading an .ogg or .opus file, convert it to MP3 with ffmpeg:
     ffmpeg -i input.ogg -codec:a libmp3lame -b:a 96k -ac 2 assets/music/music.mp3

2. Pixabay Music — Pixabay Content License (free, no attribution required):
   https://pixabay.com/music/
   Search: "romantic soft piano" or "wedding piano background"
   Filter by Mood: Calm / Romantic, Instrument: Piano.

   Note: Check each track's license modal before downloading. If a Creative
   Commons Attribution (CC BY) track is used instead, add credit to
   `config.js -> music.attribution` and visibly in the footer or README.

To disable background music completely, set `music.enabled: false` in config.js.
