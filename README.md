# Petit à Petit · French in shorts

A Reels/Shorts-style French learning app: swipe through short animated scenes, answer quick quizzes, and let an adaptive feed take you from total beginner (A1) to advanced (C1).

Live at **https://s0l0guy.github.io/French-Learning/**

## Features
- **Main feed**: 827 mini-scenes (about 70 per level) across 12 CEFR levels, read aloud by your browser's French voice (a different voice for each speaker), plus tap-to-translate, grammar bites and comprehension questions.
- **Exercise types**: multiple choice, fill in the blank, typing (with accent buttons and hints), dictation, word-order tiles, matching pairs, and speaking practice.
- **Speaking & pronunciation**: uses the browser's built-in speech-to-text (Chrome, Edge, Safari) and colors each word green or red so you see what was understood. 🗣️ *Shadow* on any scene lets you repeat each line after the speaker. Where the browser supports it, recognition runs on your device. No browser support? Use your keyboard's dictation mic instead. A *Can't speak right now* button skips without adding or removing points. If only a word or two come back red, you fix just those words, then say the full sentence once more. Tap the mic to talk and tap again when done (or just pause); ⚙️ › *Test my microphone* shows live what is heard, or why it fails.
- **Adaptive algorithm**: tracks what you get right, skip, replay or translate; reviews weak phrases; unlocks the next level once you've mastered 45 of its phrases (60% for smaller levels).
- **Practice modes** (🎯): days of the week, months & dates, numbers (0 → 999 999 and years), and verb conjugation (17 verbs × 6 tenses).
- Progress saves in the browser (localStorage). Use ⚙️ → *Copy my progress code* to move it to another device.

## Project structure
No build step: plain HTML, CSS and JavaScript. Scripts load in order with `defer` and share globals, so it also works when you open `index.html` straight from disk.

```
index.html                 page markup + script order
css/styles.css             all styles
js/core/utils.js           small helpers ($, esc, shuffle…)
js/content/levels.js       the 12 levels + sc() helper
js/content/scenes-*.js     original scenes, grouped by CEFR band (a1, a2, b1, b2-c1)
js/content/more/level-XX.js 50 extra scenes per level (one file per level)
js/content/grammar.js      grammar bite cards
js/content/tips.js         pronunciation tips
js/core/state.js           phrase index + saved progress
js/core/speech.js          text-to-speech (a voice per character)
js/core/listen.js          speech-to-text + word-by-word pronunciation scoring
js/core/algorithm.js       what to show next, quiz building, level-ups
js/ui/cards.js             card rendering + feed scrolling
js/ui/scene-player.js      plays a scene line by line
js/ui/quiz.js              multiple-choice, typing and drill answers
js/ui/hud-settings.js      top bar, settings sheet, level picker
js/modes/modes-core.js     practice-mode switching + mode picker
js/modes/days.js           days-of-the-week drills
js/modes/months.js         months & dates drills
js/modes/numbers.js        number words + drills
js/modes/conjugation.js    conjugation engine + drills
js/main.js                 keyboard shortcuts + start-up (loads last)
```

## Adding content
- **New scene**: add a line to the matching `js/content/more/level-XX.js` file (or `scenes-*.js`):
  `sc('s300', 3, 'Title', '🥐', ['👩','👨'], [[0,"French line","English"], …], [["key phrase","meaning"], …], ["Question?","right answer","wrong","wrong","wrong"])`.
  Every key phrase must appear word for word in one of the lines (it's used for fill-in-the-blank). The last argument (comprehension question) is optional.
- **New verb**: add a row to `VERBS` in `js/modes/conjugation.js`.
- **New mode**: add an entry to `MODES` in `modes-core.js`, create `js/modes/yourmode.js` that sets `MODEGEN.yourmode = {progress, next, quiz}`, and add its `<script>` tag to `index.html` before `main.js`.
