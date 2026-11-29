const ROWS = 6, COLS = 5;
const KEYS = [
  ["ض","ص","ث","ق","ف","غ","ع","ه","خ","ح","ج","د"],
  ["ش","س","ي","ب","ل","ا","ت","ن","م","ك","ط"],
  ["إدخال","ذ","ئ","ء","ؤ","ر","ى","ة","و","ز","ظ","⌫"]
];
const normalize = ch => ({"أ":"ا","إ":"ا","آ":"ا"}[ch] || ch);

// Same word for everyone each day
const start = new Date(2026, 0, 1);
const dayIndex = Math.floor((new Date() - start) / 86400000);
const answer = Array.from(WORDS[dayIndex % WORDS.length]);

let row = 0, col = 0, over = false;
const guesses = Array.from({length: ROWS}, () => Array(COLS).fill(""));
const board = document.getElementById("board");
const keyboard = document.getElementById("keyboard");
const msg = document.getElementById("message");

function buildBoard() {
  for (let r = 0; r < ROWS; r++) {
    const rowEl = document.createElement("div");
    rowEl.className = "row";
    for (let c = 0; c < COLS; c++) {
      const t = document.createElement("div");
      t.className = "tile";
      t.id = `t-${r}-${c}`;
      rowEl.appendChild(t);
    }
    board.appendChild(rowEl);
  }
}

function buildKeyboard() {
  KEYS.forEach(keys => {
    const rowEl = document.createElement("div");
    rowEl.className = "key-row";
    keys.forEach(k => {
      const b = document.createElement("button");
      b.className = "key";
      b.textContent = k;
      b.dataset.key = k;
      if (k.length > 1 || k === "⌫") b.classList.add("wide");
      b.addEventListener("click", () => handleKey(k));
      rowEl.appendChild(b);
    });
    keyboard.appendChild(rowEl);
  });
}

function handleKey(k) {
  if (over) return;
  if (k === "إدخال" || k === "Enter") return submit();
  if (k === "⌫" || k === "Backspace") return erase();
  k = normalize(k);
  if (/^[\u0621-\u064A]$/.test(k) && col < COLS) {
    guesses[row][col] = k;
    const t = document.getElementById(`t-${row}-${col}`);
    t.textContent = k;
    t.classList.add("filled");
    col++;
  }
}

function erase() {
  if (col === 0) return;
  col--;
  guesses[row][col] = "";
  const t = document.getElementById(`t-${row}-${col}`);
  t.textContent = "";
  t.classList.remove("filled");
}

function showMessage(text) {
  msg.textContent = text;
  setTimeout(() => { if (!over) msg.textContent = ""; }, 2000);
}

function score(guess) {
  const result = Array(COLS).fill("absent");
  const left = {};
  answer.forEach((ch, i) => {
    if (guess[i] === ch) result[i] = "correct";
    else left[ch] = (left[ch] || 0) + 1;
  });
  guess.forEach((ch, i) => {
    if (result[i] !== "correct" && left[ch] > 0) {
      result[i] = "present";
      left[ch]--;
    }
  });
  return result;
}

function colorKey(ch, state) {
  const b = keyboard.querySelector(`[data-key="${ch}"]`);
  if (!b) return;
  const rank = {absent: 1, present: 2, correct: 3};
  const cur = ["correct","present","absent"].find(s => b.classList.contains(s));
  if (cur && rank[cur] >= rank[state]) return;
  b.classList.remove("correct","present","absent");
  b.classList.add(state);
}

function submit() {
  if (col < COLS) return showMessage("الكلمة قصيرة");
  const guess = guesses[row];
  const result = score(guess);
  result.forEach((state, c) => {
    document.getElementById(`t-${row}-${c}`).classList.add(state);
    colorKey(guess[c], state);
  });
  if (result.every(s => s === "correct")) {
    over = true;
    msg.textContent = "أحسنت! 🎉";
    return;
  }
  row++;
  col = 0;
  if (row === ROWS) {
    over = true;
    msg.textContent = `الكلمة كانت: ${answer.join("")}`;
  }
}

document.addEventListener("keydown", e => handleKey(e.key));
buildBoard();
buildKeyboard();