// ===== Settings =====
const ROWS = 6, COLS = 5;
const ENTER = "إدخال", BACK = "⌫";
const KEYS = [
  ["ض","ص","ث","ق","ف","غ","ع","ه","خ","ح","ج","د"],
  ["ش","س","ي","ب","ل","ا","ت","ن","م","ك","ط"],
  [ENTER,"ذ","ئ","ء","ؤ","ر","ى","ة","و","ز","ظ",BACK]
];
const WIN_MSGS = ["عبقري!","رائع!","ممتاز!","أحسنت!","جيد!","نجوت بأعجوبة!"];
const FLIP_MS = 350;
const normalize = ch => ({"أ":"ا","إ":"ا","آ":"ا"}[ch] || ch);

// ===== Today's word (same for everyone) =====
const START = new Date(2026, 0, 1);
function getDayIndex() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return Math.round((d - START) / 86400000);
}
const dayIndex = getDayIndex();
const dailyWord = WORDS[dayIndex % WORDS.length];
let answer = Array.from(dailyWord);
let mode = "daily"; // "daily" or "practice"
const puzzleNo = dayIndex + 1;

// ===== Saved data =====
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
let state = load("kalima-state", null);
if (!state || state.day !== dayIndex) state = { day: dayIndex, guesses: [], status: "playing" };
const stats = load("kalima-stats", { played: 0, wins: 0, streak: 0, maxStreak: 0, dist: [0,0,0,0,0,0], lastWinDay: null });

let current = [];   // letters typed in the current row
let locked = false; // true while tiles are flipping

// ===== Elements =====
const board = document.getElementById("board");
const keyboard = document.getElementById("keyboard");
const tile = (r, c) => document.getElementById(`t-${r}-${c}`);

function buildBoard() {
  for (let r = 0; r < ROWS; r++) {
    const rowEl = document.createElement("div");
    rowEl.className = "row";
    rowEl.id = `row-${r}`;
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
      if (k === ENTER || k === BACK) b.classList.add("wide");
      b.addEventListener("click", () => { b.blur(); handleKey(k); });
      rowEl.appendChild(b);
    });
    keyboard.appendChild(rowEl);
  });
}

// ===== Typing =====
function handleKey(k) {
  if (locked || state.status !== "playing") return;
  if (k === ENTER || k === "Enter") return submit();
  if (k === BACK || k === "Backspace") return erase();
  k = normalize(k);
  if (/^[ء-غف-ي]$/.test(k) && current.length < COLS) {
    const t = tile(state.guesses.length, current.length);
    current.push(k);
    t.textContent = k;
    t.classList.add("filled", "pop");
    t.addEventListener("animationend", () => t.classList.remove("pop"), { once: true });
  }
}

function erase() {
  if (current.length === 0) return;
  current.pop();
  const t = tile(state.guesses.length, current.length);
  t.textContent = "";
  t.classList.remove("filled");
}

// Simple spelling rules that catch impossible words
function invalidReason(g) {
  if (g.length < COLS) return "الكلمة قصيرة";
  for (let i = 0; i < COLS - 1; i++) {
    if (g[i] === "ة" || g[i] === "ى") return "ة و ى تأتيان في آخر الكلمة فقط";
  }
  if (["ء", "ئ", "ؤ"].includes(g[0])) return "لا تبدأ الكلمة بهذا الحرف";
  return null;
}

// ===== Checking a guess =====
function score(guess, target = answer) {
  const result = Array(COLS).fill("absent");
  const left = {};
  target.forEach((ch, i) => {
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

function colorKey(ch, st) {
  const b = keyboard.querySelector(`[data-key="${ch}"]`);
  if (!b) return;
  const rank = { absent: 1, present: 2, correct: 3 };
  const cur = ["correct", "present", "absent"].find(s => b.classList.contains(s));
  if (cur && rank[cur] >= rank[st]) return;
  b.classList.remove("correct", "present", "absent");
  b.classList.add(st);
}

function reveal(r, letters, result, animate, done) {
  result.forEach((st, c) => {
    const t = tile(r, c);
    if (!animate) {
      t.textContent = letters[c];
      t.classList.add("filled", st);
      colorKey(letters[c], st);
      return;
    }
    setTimeout(() => {
      t.classList.add("flip");
      setTimeout(() => t.classList.add(st), FLIP_MS / 2);
      t.addEventListener("animationend", () => t.classList.remove("flip"), { once: true });
    }, c * FLIP_MS);
  });
  if (!animate) return done && done();
  setTimeout(() => {
    letters.forEach((ch, c) => colorKey(ch, result[c]));
    done && done();
  }, COLS * FLIP_MS + 100);
}

function submit() {
  const r = state.guesses.length;
  const reason = invalidReason(current);
  if (reason) {
    toast(reason);
    const rowEl = document.getElementById(`row-${r}`);
    rowEl.classList.add("shake");
    rowEl.addEventListener("animationend", () => rowEl.classList.remove("shake"), { once: true });
    return;
  }
  const letters = current;
  const result = score(letters);
  const won = result.every(s => s === "correct");
  current = [];
  state.guesses.push(letters.join(""));
  if (won) state.status = "won";
  else if (state.guesses.length === ROWS) state.status = "lost";
  if (mode === "daily") {
    save("kalima-state", state);
    if (state.status !== "playing") updateStats(won, state.guesses.length);
  }

  locked = true;
  reveal(r, letters, result, true, () => {
    locked = false;
    if (won) {
      toast(WIN_MSGS[r], 2000);
      for (let c = 0; c < COLS; c++) {
        const t = tile(r, c);
        t.style.animationDelay = `${c * 100}ms`;
        t.classList.add("bounce");
      }
      setTimeout(openStats, 2200);
    } else if (state.status === "lost") {
      toast(`الكلمة كانت: ${answer.join("")}`, 4000);
      setTimeout(openStats, 2500);
    }
  });
}

// ===== Messages =====
let toastTimer;
function toast(text, ms = 1500) {
  const el = document.getElementById("toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), ms);
}

// ===== Statistics =====
function updateStats(won, n) {
  stats.played++;
  if (won) {
    stats.wins++;
    stats.dist[n - 1]++;
    stats.streak = stats.lastWinDay === dayIndex - 1 ? stats.streak + 1 : 1;
    stats.lastWinDay = dayIndex;
    stats.maxStreak = Math.max(stats.maxStreak, stats.streak);
  } else {
    stats.streak = 0;
  }
  save("kalima-stats", stats);
}

function openStats() {
  const streakAlive = stats.lastWinDay !== null && stats.lastWinDay >= dayIndex - 1;
  document.getElementById("stat-played").textContent = stats.played;
  document.getElementById("stat-pct").textContent = stats.played ? Math.round(stats.wins / stats.played * 100) : 0;
  document.getElementById("stat-streak").textContent = streakAlive ? stats.streak : 0;
  document.getElementById("stat-max").textContent = stats.maxStreak;

  const dist = document.getElementById("dist");
  dist.innerHTML = "";
  const max = Math.max(1, ...stats.dist);
  stats.dist.forEach((v, i) => {
    const rowEl = document.createElement("div");
    rowEl.className = "dist-row";
    const hl = mode === "daily" && state.status === "won" && state.guesses.length === i + 1 ? " hl" : "";
    rowEl.innerHTML = `<span>${i + 1}</span><div class="bar${hl}" style="width:${Math.max(8, v / max * 100)}%">${v}</div>`;
    dist.appendChild(rowEl);
  });
  const dailyDone = load("kalima-state", {}).status === "won" || load("kalima-state", {}).status === "lost";
  document.getElementById("share-area").classList.toggle("hidden", !dailyDone);
  document.getElementById("again-btn").classList.toggle("hidden", state.status === "playing");
  openModal("stats-modal");
}

function updateCountdown() {
  if (getDayIndex() !== dayIndex) return location.reload(); // new day, new word
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const s = Math.floor((next - now) / 1000);
  const pad = n => String(n).padStart(2, "0");
  document.getElementById("countdown").textContent =
    `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`;
}

// ===== Sharing =====
function shareText() {
  const daily = load("kalima-state", state);
  const n = daily.status === "won" ? daily.guesses.length : "X";
  const emoji = { correct: "🟩", present: "🟨", absent: "⬛" };
  const rows = daily.guesses.map(g =>
    score(Array.from(g), Array.from(dailyWord)).map(s => emoji[s]).reverse().join("") // reversed so it reads right-to-left like the board
  );
  return `كلمة اليوم #${puzzleNo} ${n}/6\n\n${rows.join("\n")}\n\n${location.href}`;
}

async function share() {
  const text = shareText();
  try {
    if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
      await navigator.share({ text });
    } else {
      await navigator.clipboard.writeText(text);
      toast("تم النسخ! الصقها أينما تريد");
    }
  } catch (e) {
    if (e.name !== "AbortError") toast("لم يتم النسخ");
  }
}

// ===== Practice mode (extra words that don't affect stats) =====
function resetBoard() {
  current = [];
  document.querySelectorAll(".tile").forEach(t => {
    t.textContent = "";
    t.className = "tile";
    t.style.animationDelay = "";
  });
  document.querySelectorAll(".key").forEach(k => k.classList.remove("correct", "present", "absent"));
}

function startPractice() {
  mode = "practice";
  let w;
  do { w = WORDS[Math.floor(Math.random() * WORDS.length)]; } while (w === dailyWord || w === answer.join(""));
  answer = Array.from(w);
  state = { guesses: [], status: "playing" };
  resetBoard();
  closeModals();
  document.querySelector("h1").textContent = "تدريب";
  toast("كلمة تدريب: لا تؤثر على إحصائياتك", 2500);
}

// ===== Popups =====
function openModal(id) {
  document.getElementById(id).classList.remove("hidden");
}
function closeModals() {
  document.querySelectorAll(".modal").forEach(m => m.classList.add("hidden"));
}
const modalOpen = () => document.querySelector(".modal:not(.hidden)") !== null;

document.querySelectorAll(".modal").forEach(m =>
  m.addEventListener("click", e => {
    if (e.target === m || e.target.classList.contains("close")) closeModals();
  })
);
document.getElementById("help-btn").addEventListener("click", () => openModal("help-modal"));
document.getElementById("stats-btn").addEventListener("click", openStats);
document.getElementById("share-btn").addEventListener("click", share);
document.getElementById("again-btn").addEventListener("click", startPractice);

document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (modalOpen()) {
    if (e.key === "Escape") closeModals();
    return;
  }
  if (e.key === "Enter") e.preventDefault();
  handleKey(e.key);
});

// ===== Start =====
buildBoard();
buildKeyboard();
state.guesses.forEach((g, r) => {
  const letters = Array.from(g);
  reveal(r, letters, score(letters), false);
});
updateCountdown();
setInterval(updateCountdown, 1000);

if (state.status !== "playing") {
  setTimeout(openStats, 400);
} else if (!load("kalima-seen-help", false)) {
  openModal("help-modal");
  save("kalima-seen-help", true);
}
