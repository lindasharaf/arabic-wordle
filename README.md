# كلمة اليوم | Arabic Wordle

An Arabic version of Wordle. Guess the 5-letter Arabic word in 6 tries, with a new word every day.

**▶️ Play it here: https://lindasharaf.github.io/arabic-wordle/**

<img src="screenshot.png" alt="Arabic Wordle gameplay" width="320">

## Features
- Full right-to-left (RTL) layout with a custom on-screen Arabic keyboard
- Daily word that is the same for every player
- Tile flip, shake and bounce animations
- Correct coloring when a letter appears more than once
- Arabic spelling checks (for example, ة and ى can only come at the end of a word)
- Hamza forms (أ إ آ) are treated as ا
- Statistics, win streaks and a guess chart, saved in the browser with `localStorage`
- Share your result as an emoji grid 🟩🟨⬛
- Works on both phones and computers
- Your game is saved if you refresh the page

## How to play
- 🟩 Green: the letter is in the word and in the right place
- 🟨 Yellow: the letter is in the word but in a different place
- ⬛ Grey: the letter is not in the word

## Built with
HTML, CSS and vanilla JavaScript, with no frameworks or libraries. Hosted on GitHub Pages.

## Run it locally
1. Clone the repository
2. Open `index.html` with VS Code Live Server, or just open it in a browser

---
Made by [Linda Sharaf](https://github.com/lindasharaf)
