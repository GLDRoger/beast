# Narrated Product Teasers

A product teaser with a voiceover and a score. The film file still draws every frame and synthesizes its UI sounds. The voice and the music are generated audio that is mixed in at mux time, so the claim to make is "every frame drawn in code", not "no audio files". This method came out of three rounds on a launch teaser: v1 was a screen tour, rated 2/5; v2 had the keynote arc, rated 3.5/5; v3 added a human voice, a score, a faster pace and more effects, and the client called it "perfect".

### Story
- **Open mid-task, with the value visible within 3 s and readable with the sound off.** A phone lights up with the result of something the product already did. Put two or three short lines on screen beside it.
- **Name the product before you refer to it.** "It had already handled it" means nothing to someone who doesn't yet know what "it" is.
- **Frame the problem before the product.** Use a short, quotable claim on a dark stage, such as "Software is built for everyone. So it fits no one."
- **Concede, then escalate.** "Plenty of apps can make a list. Watch this." Then show the sophisticated use, with the reasoning made visible: threads light up between the email, the orders, the schedule and the customers. Land it on "It just works."
- **Keynote beats:** "Here's the part nobody else does", "Not three apps. One…", and "One more thing" after a real pause. End on the opening image, now calm.
- **Use plain words anyone understands.** No trade jargon. Swap niche examples for universal ones: supplier, delivery, order, customer, job.
- **Never call it a concept, mockup, or coming soon.** Show the product as it will be.
- **Pace:** change the picture every 3–5 s. Keep 0.2–0.5 s between voice clips, and pause on purpose only before the big line and after "One more thing". About 180 words per minute overall.

### Voice: write it like a person talking
- Give each beat one or two human touches: a restart ("So— okay."), a self-correction ("Two days late, actually."), a repeat ("Watch. Watch this."), a filler ("And, um, they talk to EACH OTHER"). More than that reads as parody.
- **Gemini 3.8 TTS** (`gemini-3.8-flash-tts`). Check the current speech-generation guide first; the model moves fast.
  - The text is treated as a **verbatim transcript**. Long "Director's Notes" blocks cause voice drift and get read aloud, so don't use them.
  - Split each beat into 2–4 short turns, each with its own short `style`, e.g. "quietly amazed, picking up speed" or "low, amused, savoring it". Style is per turn and is sent as a `speech_metadata` annotation on the Interactions API (`v1beta/interactions`).
  - Mark moments with inline angle-bracket tags: `<short pause>`, `<breath>`, `<chuckle>`, `<sigh>`.
  - Stress a word with CAPITALS.
  - Prefer a voice made with **Voice design** (`v1beta/voices`, `store: true`) from a one- or two-sentence description of the presenter. Pick it by measurement: try about 5 voices on beat 1 and keep the one with the widest pitch range (semitone SD and 5th–95th range) at about 170–190 wpm. On the client teaser, the designed voice measured 4.8 st SD and 15.9 st range, against 3.2 and 9.8 for a stock voice with a director's note.
- Check every take automatically. `scripts/narration/tts.mjs` transcribes it with whisper.cpp, using a verbatim prompt so fillers survive. It rejects a take that drops words, reads style text aloud, falls outside 110–230 wpm, or has too few voiced frames (a whisper or a drift). Then it cuts dead air, adds the deliberate pauses back (`pauses.json`), and writes word and turn start times so the picture can land on the words.

### Score
- **Lyria 3.5** (`v1beta/models/lyria-3.5:generateContent`, about $0.08 a track): one instrumental at the film's length. Write a prompt with `[m:ss - m:ss]` sections laid on the beat times: soft open, a lift at the logo, a driving demo, a peak at the big line, near-silence before "One more thing", then resolve. Generate 2–4 takes and keep them all.
- Mix with `scripts/narration/mix.mjs` and `mix.py`. They level the voice clips, duck the score about 11 dB under speech by following the voice itself, ride the score's arc, add the film's synthesized UI sounds, and run a two-pass loudnorm to about −16 LUFS with a true peak of −1.5. `ride` and `probes` in `mix.mjs` are per film: rewrite them.

### Picture
- **Product UI:** take reference screenshots from the real running app at desktop and phone width, then redraw them on the canvas. Don't embed them.
  - Copy the app's tokens: colours, font stack, radius.
  - Phones get the native layout: a large title and a bottom dock, with no web sidebar button.
- **Two looks that alternate:** a near-black stage with huge kinetic type that lands on the voice's words, and the bright product UI.
- **Effects that earn their place:** slow 3D tilt and parallax on windows and phones, push-ins with a blurred, dimmed background behind a crisp focus element, a light sweep on reveals, motion smear on fast moves, and glowing threads with travelling particles when the product reasons across records.
- Each device in an "everywhere" beat needs about 2 s at readable size.

### Workflow
1. Write the treatment as a table of beats: picture, then voiceover, then the on-screen line. Get the story right first; polish is the last round.
2. Generate the voice first (`script.json` holds the turns and styles). Then set the timeline constants from the real clip lengths, so picture, music and voice follow the speech.
3. Generate the score from the beat times, build the picture, render, mix, and run the look loop.
4. Report the voice's measured numbers, the score source and what it cost, and loudness. Say that nobody listened by ear.

Keys come from `GEMINI_API_KEY` only. Never print a key, write it to a file, or put it in a log. A designed voice is stored in the user's Gemini project: mention that it can be deleted.
