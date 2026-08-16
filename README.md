# For Laiba — Birthday Surprise Website

A cinematic, animated, one-page birthday experience for Laiba, from Muhammad Irfan.

## How to open it
Just open `index.html` in a browser. No build step, no server required —
though if your browser blocks local file access to images/audio, right-click
the folder and "Open with Live Server" (VS Code extension) or run:

```
cd birthday-surprise
python3 -m http.server 8000
```
then visit `http://localhost:8000`.

## 1. Add Laiba's photos
Drop your images into `assets/images/` using **exactly these filenames**:

```
laiba-01.jpg
laiba-02.jpg
laiba-03.jpg
laiba-04.jpg
laiba-05.jpg
laiba-06.jpg
```

Until a file is added, that spot shows an elegant "Add photo" placeholder —
nothing breaks. Want more or fewer photos? Copy/paste a `<figure class="poloroid">`
block in `index.html` (Page 3) and add the matching filename to the `PHOTOS`
array at the top of `script.js` for your own reference.

## 2. Add chat screenshots
Same idea — drop images into `assets/images/` named:

```
chat-01.jpg
chat-02.jpg
```

## 3. Edit the sample chat bubbles
Open `script.js` and find `CHAT_MESSAGES` near the top. Edit the `text` and
`time` fields to whatever you'd like the animated chat bubbles to say.

## 4. Add background music (optional)
1. Put an MP3 file in `assets/music/`.
2. Open `script.js` and change:
   ```js
   const BIRTHDAY_MUSIC = "assets/music/YOUR_MUSIC_FILE.mp3";
   ```
   to your file's actual name, e.g. `assets/music/our-song.mp3`.
3. Music never autoplays — Laiba taps the 🔇 button top-right to turn it on.

## 5. Countdown & test mode
At the top of `script.js`:

```js
const BIRTHDAY_CONFIG = {
  recipientName: "Laiba",
  senderName: "Muhammad Irfan",
  birthdayMonth: 8,
  birthdayDay: 28,
  countdownMinutes: 5,
  testMode: true   // <-- change this
};
```

- While `testMode: true`, the countdown is shortened to 8 seconds and a
  "Skip (test mode)" button appears, so you can preview every page quickly.
- Before sending the real link, set `testMode: false`. The full 5-minute
  countdown (`countdownMinutes`) will run for real.

## 6. Personalize the letter (Page 5)
The birthday letter text lives directly in `index.html` inside the
`<div class="letter" id="letter">` block — edit the `<p>` tags freely.

## Project structure
```
index.html
style.css
script.js
assets/
  images/   <- photos + chat screenshots go here
  music/    <- optional background music goes here
```

## Notes
- Fully responsive: tested conceptually from 360px phones up through desktop.
- Respects `prefers-reduced-motion` for accessibility.
- No analytics, no tracking, no login — just the experience.
