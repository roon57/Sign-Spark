# ✋ Sign Spark

**An ASL alphabet learning game for hearing-impaired children, designed for teacher + child together.**

Sign Spark shows a hand sign illustration for a letter of the ASL (American Sign Language) alphabet. The teacher helps the child form the sign, then the child picks the matching letter from three big buttons. No audio required — the game is 100% visual.

---

## 🎮 How to Play

1. Open `index.html` in any browser (no install needed)
2. Press **Let's Play!**
3. A hand sign appears on screen
4. **Teacher**: read the tip at the bottom and help the child copy the sign with their hand
5. **Child**: tap the letter button that matches the sign
6. Green = correct ✅ | Red = wrong, and the right answer lights up green
7. 10 rounds, then a results screen with a score

---

## 🗂️ File Structure

```
sign-spark/
├── index.html     — Game layout & screens
├── style.css      — Warm, high-contrast visual design
├── game.js        — Game logic, scoring, confetti
├── asl_signs.js   — SVG hand illustrations for all 26 ASL letters
└── README.md      — This file
```

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤟 **26 ASL signs** | Illustrated SVG hand signs for every letter A–Z |
| 👆 **Teacher tips** | Each sign includes a plain-language instruction for the teacher |
| 🎯 **3-choice quiz** | One correct answer + 2 distractors, randomised each game |
| 🎉 **Celebrations** | Confetti + sound tones on correct answers |
| 🔢 **Keyboard shortcuts** | Press 1, 2, or 3 to pick choices (useful for teacher-guided play) |
| 📊 **10-round scoring** | Personalised results message based on score |
| 🌈 **Fully visual** | Zero dependency on audio — designed for hearing-impaired users |

---

## 🌐 Browser Support

Works in any modern browser — Chrome, Firefox, Safari, Edge.
No internet required after first load (fonts load from Google Fonts on first visit only).

---

## ♿ Accessibility Notes

- All interactive elements have `aria-label` attributes
- Progress bar uses `role="progressbar"` with `aria-valuenow`
- All buttons have visible focus indicators
- High contrast colours throughout
- Game does not rely on audio at any point

---

## 📚 Educational Rationale

This game targets **visual phonological awareness** — connecting a visual symbol (the ASL hand sign) to its corresponding letter. For hearing-impaired learners, fingerspelling (the ASL alphabet) is a foundational literacy bridge between signed and written language. The teacher-guided format ensures the child is not just passively clicking but actively forming each sign with their own hands.

---

## 🛠️ Customisation

In `game.js` you can:
- Change `ROUNDS` (default: 10) to shorten or lengthen the game
- Change `CHOICES_COUNT` (default: 3) to make it easier (2) or harder (4)
- Edit `TEACHER_TIPS` to simplify or expand the hand-forming instructions

In `asl_signs.js` you can tweak the SVG illustrations if needed.

---

Made with ❤️ for special education students.
