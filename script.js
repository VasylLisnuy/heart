const PHRASES = [
  "I love you", "Seni seviyorum", "Te amo", "Je t'aime", "Ich liebe dich",
  "Ti amo", "Eu te amo", "Я тебя люблю", "Я тебе кохаю", "사랑해", "愛してる",
  "我爱你", "मैं तुमसे प्यार करता हूँ", "Σ'αγαπώ", "Ik hou van jou",
  "Jag älskar dig", "Kocham cię", "Anh yêu em", "Aku cinta kamu", "Volim te"
];

const OUTLINE_DELAY = 45; // мс между словами на контуре
const FILL_DELAY = 25;    // мс между словами внутри
const FILL_COUNT = 400;   // сколько попыток поставить слово внутрь

const container = document.getElementById("heart");
const measureCtx = document.createElement("canvas").getContext("2d");
const random = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Формула сердца
function heartPoint(t) {
  return {
    x: 16 * Math.sin(t) ** 3,
    y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
  };
}

// Контур сердца для проверки "точка внутри"
const outline = [];
for (let i = 0; i < 400; i++) outline.push(heartPoint((i / 400) * Math.PI * 2));

function insideHeart(x, y) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i], b = outline[j];
    if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

function build() {
  container.innerHTML = "";
  const W = window.innerWidth;
  const H = window.innerHeight;
  const scale = Math.min(W / 36, H / 33);  // размер сердца под экран
  const cx = W / 2;
  const cy = H / 2 + scale * 1.5;
  const toScreen = (p) => ({ x: cx + p.x * scale, y: cy + p.y * scale });

  const placed = []; // занятые прямоугольники, чтобы слова не налезали
  const fits = (r) =>
    !placed.some((o) => r.x < o.x + o.w && r.x + r.w > o.x && r.y < o.y + o.h && r.y + r.h > o.y);

  const words = [];

  function tryAdd(x, y, size, force) {
    const text = random(PHRASES);
    measureCtx.font = `bold ${size}px Arial`;
    const w = measureCtx.measureText(text).width + 4;
    const h = size + 2;
    const rect = { x: x - w / 2, y: y - h / 2, w, h };
    if (!force && !fits(rect)) return false;
    placed.push(rect);
    words.push({ text, x, y, size });
    return true;
  }

  // 1) Контур: идём по сердцу с ровным шагом
  const step = scale * 0.9;
  let last = null;
  for (let i = 0; i < 2000; i++) {
    const p = toScreen(heartPoint((i / 2000) * Math.PI * 2));
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= step) {
      if (tryAdd(p.x, p.y, scale * 0.42, false)) last = p;
    }
  }
  const outlineCount = words.length;

  // 2) Заполнение: случайные точки внутри сердца
  for (let i = 0; i < FILL_COUNT * 6 && words.length < outlineCount + FILL_COUNT; i++) {
    const hx = Math.random() * 32 - 16;
    const hy = Math.random() * 30 - 17;
    if (!insideHeart(hx, hy)) continue;
    const p = toScreen({ x: hx, y: hy });
    const size = scale * (0.3 + Math.random() * 0.2);
    tryAdd(p.x, p.y, size, false);
  }

  // Показываем слова по очереди
  words.forEach((w, i) => {
    const el = document.createElement("span");
    el.className = "word";
    el.textContent = w.text;
    el.style.left = w.x + "px";
    el.style.top = w.y + "px";
    el.style.fontSize = w.size + "px";
    const delay = i < outlineCount
      ? i * OUTLINE_DELAY
      : outlineCount * OUTLINE_DELAY + (i - outlineCount) * FILL_DELAY;
    el.style.animationDelay = delay + "ms";
    // коли слово з'явилось — вмикаємо м'яке світіння (з випадковим зсувом, щоб мерехтіло не синхронно)
    el.addEventListener("animationend", () => {
      el.style.animationDelay = -(Math.random() * 2.5) + "s";
      el.classList.add("glow");
    }, { once: true });
    container.appendChild(el);
  });
}

build();

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(build, 300);
});