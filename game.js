/* ==========================================================
   From Student to Master — The Mansion
   An interactive journey based on the book by Chante Earl
   ========================================================== */

"use strict";

/* ---------------- Room metadata ---------------- */

const ROOMS = [
  { id: "mirror",  emoji: "🪞", name: "The Mirror Room",  chapter: "Chapter 1 · Awaking Ambition",     key: "Key of Ambition",  keyEmoji: "🔑" },
  { id: "library", emoji: "📚", name: "The Library",      chapter: "Chapter 2 · Make It Personal",     key: "Key of Learning",  keyEmoji: "🗝️" },
  { id: "garden",  emoji: "🌹", name: "The Garden",       chapter: "Chapter 3 · Power in Wishing",     key: "Key of Desire",    keyEmoji: "🔑" },
  { id: "study",   emoji: "💼", name: "The Study",        chapter: "Chapter 4 · Time to Work",         key: "Key of Action",    keyEmoji: "🗝️" },
  { id: "park",    emoji: "🌳", name: "The Park",         chapter: "Chapter 5 · Focus and Clarity",    key: "Key of Focus",     keyEmoji: "🔑" },
  { id: "porch",   emoji: "🌇", name: "The Porch",        chapter: "Chapter 6 · Owner, Not a Loaner",  key: "Key of Ownership", keyEmoji: "🗝️" },
  { id: "living",  emoji: "🛋️", name: "The Living Room",  chapter: "Chapter 7 · Specialized Knowledge",key: "Key of Knowledge", keyEmoji: "🔑" },
  { id: "road",    emoji: "🛤️", name: "The Open Road",    chapter: "Chapter 8 · Richard’s Journey",    key: "Key of Resilience",keyEmoji: "🗝️" },
  { id: "legacy",  emoji: "🏛️", name: "The Legacy Hall",  chapter: "Chapter 9 · Building a Legacy",    key: "Key of Legacy",    keyEmoji: "🔑" },
];

const KEY_LESSONS = {
  mirror:  "“When we visualize ourselves as successful and confident, we begin to believe it is possible — and start taking action to make it a reality.”",
  library: "“Failure is not the end of the road. It is an opportunity to learn and grow.”",
  garden:  "“Having a strong desire is the starting point for achieving anything in life.”",
  study:   "“Find ways to make money that don’t require you to trade every hour of your day for it.”",
  park:    "“Distractions are anything that takes your focus away from your goals. Guard your time and energy.”",
  porch:   "“Be an owner, not a loaner. Owners build wealth; loaners build debt.”",
  living:  "“Specialized knowledge is often what sets successful people apart from those who struggle.”",
  road:    "“The path to success is never a straight line. Stay focused, stay determined, and keep learning.”",
  legacy:  "“True success is not only achieving your own dreams, but helping countless others achieve theirs.”",
};

const DREAMS = [
  "Start my own business 💼",
  "Become a great investor 📈",
  "Build my dream home 🏡",
  "Become a doctor 🩺",
  "Create amazing technology 💻",
  "Become an artist or creator 🎨",
  "Help my community thrive 🤝",
  "Travel the whole world ✈️",
];

/* ---------------- State ---------------- */

const SAVE_KEY = "fstm-mansion-v1";

let state = loadState();

function defaultState() {
  return {
    name: "",
    dream: "",
    keys: {},          // roomId -> true
    started: false,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return Object.assign(defaultState(), JSON.parse(raw));
  } catch (e) { /* fresh start */ }
  return defaultState();
}

function saveState() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

function keysCount() {
  return ROOMS.filter(r => state.keys[r.id]).length;
}

function nextRoomIndex() {
  for (let i = 0; i < ROOMS.length; i++) {
    if (!state.keys[ROOMS[i].id]) return i;
  }
  return -1;
}

/* ---------------- Tiny DOM helpers ---------------- */

const app = document.getElementById("app");
const modalRoot = document.getElementById("modal-root");

function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
    }
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(c));
  }
  return el;
}

let cleanupFns = [];
function onCleanup(fn) { cleanupFns.push(fn); }

function show(builder) {
  cleanupFns.forEach(fn => { try { fn(); } catch (e) {} });
  cleanupFns = [];
  app.innerHTML = "";
  app.style.animation = "none";
  void app.offsetWidth; // restart entry animation
  app.style.animation = "";
  builder(app);
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  renderKeyring();
}

function renderKeyring() {
  const ring = document.getElementById("keyring");
  ring.innerHTML = "";
  for (const r of ROOMS) {
    ring.append(h("span", {
      class: "ring-key" + (state.keys[r.id] ? " owned" : ""),
      title: r.key + (state.keys[r.id] ? " — earned!" : " — not yet earned"),
    }, r.keyEmoji));
  }
}

function dialogue(who, avatar, ...paras) {
  return h("div", { class: "dialogue" },
    h("div", { class: "avatar" }, avatar),
    h("div", null,
      h("div", { class: "who" }, who),
      ...paras.map(p => h("p", null, p)),
    ),
  );
}

function roomHeader(room) {
  return h("div", { class: "room-header" },
    h("span", { class: "room-emoji" }, room.emoji),
    h("h2", null,
      h("span", { class: "chapter-tag" }, room.chapter),
      room.name,
    ),
  );
}

function backToMap() {
  return h("button", { class: "back-link", onclick: () => show(mapScreen) }, "← Back to the mansion map");
}

function firstName() {
  return (state.name || "friend").split(" ")[0];
}

/* ---------------- Key award modal ---------------- */

function awardKey(roomId, onDone) {
  if (state.keys[roomId]) { onDone ? onDone() : show(mapScreen); return; }
  state.keys[roomId] = true;
  saveState();
  renderKeyring();

  const room = ROOMS.find(r => r.id === roomId);
  const allDone = keysCount() === ROOMS.length;

  const overlay = h("div", { class: "overlay" },
    h("div", { class: "key-modal" },
      h("span", { class: "big-key" }, room.keyEmoji),
      h("h3", null, `You earned the ${room.key}!`),
      h("p", null, `${keysCount()} of ${ROOMS.length} keys collected`),
      h("div", { class: "lesson" }, KEY_LESSONS[roomId]),
      h("button", {
        class: "btn btn-gold",
        onclick: () => {
          modalRoot.innerHTML = "";
          if (onDone) onDone();
          else if (allDone) show(certificateScreen);
          else show(mapScreen);
        },
      }, allDone ? "Claim your Mastery Certificate ✨" : "Continue the journey"),
    ),
  );
  modalRoot.innerHTML = "";
  modalRoot.append(overlay);
}

/* ==========================================================
   SCREEN: Intro / welcome
   ========================================================== */

function introScreen(root) {
  root.append(
    h("h1", { class: "title" }, "From Student to Master"),
    h("p", { class: "subtitle" }, "An interactive journey to wealth and success — based on the book by Chante Earl."),
    h("div", { class: "panel" },
      h("p", { class: "narration" },
        "You are a young dreamer with a big ambition. One day, a mysterious letter arrives — an invitation to visit your wealthy Uncle Stewart’s mansion, where the secrets of wealth and success await…"),
      dialogue("Mr. Wiseman, the butler", "🎩",
        "Welcome to the mansion. I trust you had a pleasant journey?",
        "Uncle Stewart has prepared nine rooms for you. In each room, a lesson — and a key. Collect all nine keys to go From Student… to Master.",
        "But first — may I ask your name?"),
      h("div", { class: "field" },
        h("label", { for: "name-input" }, "Your name"),
        h("input", { type: "text", id: "name-input", maxlength: "30", placeholder: "Type your name…", value: state.name || "" }),
      ),
      h("div", { class: "field" },
        h("label", null, "And your big dream? (choose one, or write your own)"),
        h("div", { class: "chips", id: "dream-chips" },
          DREAMS.map(d => h("button", {
            class: "chip" + (state.dream === d ? " selected" : ""),
            onclick: (e) => {
              document.querySelectorAll("#dream-chips .chip").forEach(c => c.classList.remove("selected"));
              e.currentTarget.classList.add("selected");
              document.getElementById("dream-custom").value = "";
            },
          }, d)),
        ),
        h("input", { type: "text", id: "dream-custom", maxlength: "60", placeholder: "…or type your own dream here", style: "margin-top:10px;width:100%;font-size:16px;padding:12px 14px;border:2px solid #d8cfba;border-radius:10px;background:#fffdf8;" }),
      ),
      h("div", { class: "btn-row center" },
        h("button", {
          class: "btn btn-gold",
          onclick: () => {
            const name = document.getElementById("name-input").value.trim();
            const custom = document.getElementById("dream-custom").value.trim();
            const chip = document.querySelector("#dream-chips .chip.selected");
            const dream = custom || (chip ? chip.textContent : "");
            if (!name) {
              document.getElementById("name-input").classList.add("shake");
              setTimeout(() => document.getElementById("name-input").classList.remove("shake"), 450);
              document.getElementById("name-input").focus();
              return;
            }
            state.name = name;
            state.dream = dream || "achieve wealth and success";
            state.started = true;
            saveState();
            show(mapScreen);
          },
        }, "Enter the Mansion →"),
      ),
    ),
  );
}

/* ==========================================================
   SCREEN: Mansion map
   ========================================================== */

function mapScreen(root) {
  const count = keysCount();
  const nextIdx = nextRoomIndex();

  root.append(
    h("div", { class: "mansion-top" }, h("span", { class: "mansion-roof" }, "🏛️")),
    h("h1", { class: "title", style: "margin-top:0;font-size:clamp(24px,4vw,34px);" }, "Uncle Stewart’s Mansion"),
    h("p", { class: "map-progress" },
      count === 0
        ? `Welcome, ${firstName()}. Nine rooms. Nine lessons. Nine keys.`
        : count === ROOMS.length
          ? h("span", null, h("b", null, "All nine keys collected!"), " The Master’s Hall awaits.")
          : h("span", null, "Keys collected: ", h("b", null, `${count} / ${ROOMS.length}`)),
    ),
  );

  const grid = h("div", { class: "room-grid" });

  ROOMS.forEach((room, i) => {
    const done = !!state.keys[room.id];
    const isNext = i === nextIdx;
    const locked = !done && !isNext;

    const door = h("button", {
      class: "door" + (done ? " done" : isNext ? " next" : " locked"),
      onclick: () => {
        if (locked) return;
        show(ROOM_SCREENS[room.id]);
      },
    },
      h("span", { class: "door-emoji" }, done ? "✅" : locked ? "🔒" : room.emoji),
      h("span", { class: "door-name" }, room.name),
      h("span", { class: "door-sub" }, room.chapter),
      h("span", { class: "door-state" }, done ? room.key + " ✓" : isNext ? "Enter →" : "Locked"),
    );
    grid.append(door);
  });

  // Final hall door
  const allDone = count === ROOMS.length;
  grid.append(h("button", {
    class: "door final" + (allDone ? " next" : " locked"),
    onclick: () => { if (allDone) show(certificateScreen); },
  },
    h("span", { class: "door-emoji" }, allDone ? "🏆" : "🔒"),
    h("span", { class: "door-name" }, "The Master’s Hall"),
    h("span", { class: "door-sub" }, allDone ? "Your Mastery Certificate awaits" : "Collect all nine keys to enter"),
  ));

  root.append(grid);

  root.append(h("div", { style: "text-align:center;margin-top:18px;" },
    h("button", {
      class: "back-link",
      onclick: () => {
        if (confirm("Start the whole journey over? Your keys and progress will be erased.")) {
          state = defaultState();
          saveState();
          show(introScreen);
        }
      },
    }, "↻ Restart journey"),
  ));
}

/* ==========================================================
   ROOM 1 — The Mirror Room (Awaking Ambition)
   ========================================================== */

function roomMirror(root) {
  const room = ROOMS[0];
  const panel = h("div", { class: "panel" });

  panel.append(
    roomHeader(room),
    h("p", { class: "narration" },
      "That night, you dream of a magnificent castle. Inside, you find a room with a large, ornate mirror. You step closer…"),
    dialogue("Uncle Stewart", "🧓",
      "When you look into this mirror, don’t see who you are today. See who you are becoming.",
      "Our thoughts and beliefs shape our reality. When you visualize yourself as successful and confident, you begin to believe it is possible — and you start taking action."),
    h("p", { class: "quiz-q" }, "Step up to the mirror and look at your future self:"),
  );

  const mirrorWrap = h("div", { class: "mirror-wrap" });
  const mirror = h("div", { class: "mirror", style: "cursor:pointer;" },
    h("span", { class: "future-emoji" }, "✨"),
    h("span", { class: "future-name" }, "Tap the mirror"),
    h("span", { class: "future-line" }, "…and dare to see your future."),
  );

  let revealed = false;
  mirror.addEventListener("click", () => {
    if (revealed) return;
    revealed = true;
    mirror.innerHTML = "";
    mirror.append(
      h("span", { class: "future-emoji" }, "🌟"),
      h("span", { class: "future-name" }, `Future ${firstName()}`),
      h("span", { class: "future-line" },
        `Richer. More confident. More successful than ever before. Your dream — “${stripEmoji(state.dream)}” — has become your reality. And it all began with a single step.`),
    );
    panel.append(
      h("div", { class: "btn-row center" },
        h("button", { class: "btn btn-gold", onclick: () => awardKey("mirror") }, "I can see it. ✦ Claim the Key of Ambition"),
      ),
    );
  });

  mirrorWrap.append(mirror);
  panel.append(mirrorWrap);
  root.append(panel, backToMap());
}

function stripEmoji(s) {
  return s.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").trim();
}
function lowerFirst(s) {
  return s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
}

/* ==========================================================
   ROOM 2 — The Library (Make It Personal)
   ========================================================== */

const RESTAURANT_LESSONS = [
  { text: "Do your market research before you start", good: true,  why: "Uncle Stewart admitted he never checked whether customers wanted his restaurant." },
  { text: "Advertise so people know you exist", good: true,  why: "The restaurant failed partly because no one knew about it." },
  { text: "Give excellent customer service", good: true,  why: "Customers who feel cared for come back — and bring friends." },
  { text: "Never put ALL your money into one venture", good: true,  why: "He invested everything in one place, so the failure left him with nothing." },
  { text: "Give up on being an entrepreneur", good: false, why: "Uncle Stewart almost did — but failure is a lesson, not the end of the road." },
  { text: "Blame the customers for not coming", good: false, why: "Blame teaches you nothing. Honest analysis teaches you everything." },
  { text: "Hide the failure and never speak of it", good: false, why: "Sharing what went wrong is exactly how Uncle Stewart turned it into wisdom." },
  { text: "Borrow more money and repeat the same plan", good: false, why: "Repeating the same mistakes with borrowed money digs a deeper hole." },
];

function roomLibrary(root) {
  const room = ROOMS[1];
  let found = 0;
  const panel = h("div", { class: "panel" });

  panel.append(
    roomHeader(room),
    dialogue("Uncle Stewart", "🧓",
      "In my early twenties, I opened a restaurant. I poured all my time, energy, and money into it — and it failed. I was devastated. I felt like giving up on my dreams.",
      "But instead, I took a step back and analyzed what went wrong. Failure is not the end of the road — it is an opportunity to learn and grow."),
    h("p", { class: "quiz-q" }, `Help Uncle Stewart find the 4 true lessons inside his failure. Choose wisely, ${firstName()}:`),
  );

  const counter = h("p", { class: "sort-progress" }, "Lessons found: 0 / 4");
  const grid = h("div", { class: "pick-grid" });

  const shuffled = [...RESTAURANT_LESSONS].sort(() => Math.random() - 0.5);
  for (const item of shuffled) {
    const card = h("button", { class: "pick-card" }, item.text);
    card.addEventListener("click", () => {
      if (card.classList.contains("right") || card.classList.contains("wrong")) return;
      if (item.good) {
        card.classList.add("right");
        card.append(h("span", { class: "why" }, "✓ " + item.why));
        found++;
        counter.textContent = `Lessons found: ${found} / 4`;
        if (found === 4) showBookshelf();
      } else {
        card.classList.add("wrong", "shake");
        card.append(h("span", { class: "why" }, "✗ " + item.why));
        setTimeout(() => card.classList.remove("shake"), 450);
      }
    });
    grid.append(card);
  }

  panel.append(counter, grid);

  function showBookshelf() {
    const shelfPanel = h("div", { class: "panel" },
      dialogue("Uncle Stewart", "🧓",
        "Well done! Now — this is my personal library. Reading is an essential habit that will help you gain new insights, knowledge, and ideas.",
        "Choose a book from this shelf to take with you. Any book that speaks to you and your dreams."),
      h("div", { class: "bookshelf" },
        bookBtn("Think and Grow Rich", "Napoleon Hill", "#7a1f1f", true),
        bookBtn("The Art of Focus", "On clarity & purpose", "#1f4d7a"),
        bookBtn("Own Your Future", "Assets & freedom", "#2e5d3a"),
        bookBtn("The Mentor’s Path", "Wisdom & legacy", "#5d3a6e"),
      ),
    );
    root.insertBefore(shelfPanel, root.lastChild);
    shelfPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bookBtn(title, sub, color, special) {
    return h("button", {
      class: "book",
      style: `background:linear-gradient(160deg, ${color}, #1a1a2a);`,
      onclick: () => {
        const note = special
          ? "“An excellent choice,” Uncle Stewart says, nodding approvingly. “That very book changed my life. I believe it will teach you many valuable lessons on your journey.”"
          : "“A fine choice,” Uncle Stewart says with a smile. “Every great book read with an open mind brings you one step closer to mastery.”";
        modalRoot.innerHTML = "";
        modalRoot.append(h("div", { class: "overlay" },
          h("div", { class: "key-modal" },
            h("span", { class: "big-key" }, "📖"),
            h("h3", null, title),
            h("p", null, note),
            h("button", { class: "btn btn-gold", style: "margin-top:16px;", onclick: () => { modalRoot.innerHTML = ""; awardKey("library"); } },
              "Take the book ✦ Claim the Key of Learning"),
          ),
        ));
      },
    }, title, h("small", null, sub));
  }

  root.append(panel, backToMap());
}

/* ==========================================================
   ROOM 3 — The Garden (Power in Wishing)
   ========================================================== */

function roomGarden(root) {
  const room = ROOMS[2];
  const panel = h("div", { class: "panel" });

  panel.append(
    roomHeader(room),
    h("p", { class: "narration" },
      "Uncle Stewart invites you to the garden for a chat among the roses."),
    dialogue("Uncle Stewart", "🧓",
      `My dear ${firstName()}, I want to help you understand what it truly means to desire something. Wishing is the first step in achieving your goals — setting clear intentions and visualizing your desired outcome.`,
      "I'm going to ask you three questions. Answer them honestly — about YOUR dream."),
    h("p", { class: "narration", style: "text-align:center;font-size:18px;" }, `Your dream: “${stripEmoji(state.dream)}”`),
  );

  const questions = [
    {
      q: "1. How much time and effort are you willing to invest to achieve it?",
      placeholder: "e.g. I will practice every day, even when it's hard…",
    },
    {
      q: "2. When obstacles appear in your path, how will you overcome them and stay focused?",
      placeholder: "e.g. I will learn from setbacks and surround myself with supportive people…",
    },
    {
      q: "3. What sacrifices are you willing to make for the sake of your goal?",
      placeholder: "e.g. Less time on games and TV, saving instead of spending…",
    },
  ];

  const inputs = [];
  questions.forEach((item) => {
    panel.append(h("p", { class: "quiz-q" }, item.q));
    const ta = h("textarea", { placeholder: item.placeholder, maxlength: "300" });
    inputs.push(ta);
    panel.append(h("div", { class: "field" }, ta));
  });

  panel.append(
    h("div", { class: "btn-row center" },
      h("button", {
        class: "btn btn-gold",
        onclick: () => {
          const vals = inputs.map(i => i.value.trim());
          const emptyIdx = vals.findIndex(v => v.length < 3);
          if (emptyIdx >= 0) {
            inputs[emptyIdx].classList.add("shake");
            setTimeout(() => inputs[emptyIdx].classList.remove("shake"), 450);
            inputs[emptyIdx].focus();
            return;
          }
          const wishPanel = h("div", { class: "panel" },
            dialogue("Uncle Stewart", "🧓",
              "Well done! You've demonstrated a true understanding of desire. Passion, determination, and sacrifice are the key ingredients to success.",
              "Now seal it. Read your wish aloud — this is your blueprint. Your subconscious mind will work on it, guiding your actions toward your desired outcome."),
            h("div", { class: "certificate", style: "padding:28px;" },
              h("div", { class: "cert-head" }, "My Burning Desire"),
              h("p", { class: "cert-body", style: "margin-top:14px;" },
                h("strong", null, `I, ${state.name}, desire to ${stripEmoji(lowerFirst(state.dream))}.`)),
              h("p", { class: "cert-body", style: "margin-top:10px;" }, `I will invest: ${vals[0]}`),
              h("p", { class: "cert-body", style: "margin-top:6px;" }, `When obstacles come: ${vals[1]}`),
              h("p", { class: "cert-body", style: "margin-top:6px;" }, `I am willing to sacrifice: ${vals[2]}`),
            ),
            h("div", { class: "btn-row center" },
              h("button", { class: "btn btn-gold", onclick: () => awardKey("garden") }, "I wish it. I will work for it. ✦ Claim the Key of Desire"),
            ),
          );
          root.insertBefore(wishPanel, root.lastChild);
          wishPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        },
      }, "Present my answers to Uncle Stewart"),
    ),
  );

  root.append(panel, backToMap());
}

/* ==========================================================
   ROOM 4 — The Study (Time to Work) — money simulator
   ========================================================== */

const SIM_ASSETS = [
  { id: "bond",   emoji: "🏦", name: "Savings Bond",    cost: 50,  income: 8,  knowledge: 0 },
  { id: "stand",  emoji: "🍋", name: "Lemonade Stand",  cost: 80,  income: 15, knowledge: 0 },
  { id: "stocks", emoji: "📈", name: "Stock Fund",      cost: 120, income: 25, knowledge: 2 },
  { id: "store",  emoji: "🛍️", name: "Online Store",    cost: 200, income: 45, knowledge: 2 },
  { id: "rental", emoji: "🏠", name: "Rental Property", cost: 300, income: 60, knowledge: 4 },
];

const SIM_TARGET = 100;    // passive income per round to win
const SIM_ROUNDS = 8;
const SIM_WAGE = 40;       // $ per energy spent working
const SIM_COST_OF_LIVING = 60;

function roomStudy(root) {
  const room = ROOMS[3];

  const sim = {
    round: 1,
    cash: 50,
    knowledge: 0,
    owned: {},      // assetId -> count
    energy: 4,
    log: [],
  };

  const panel = h("div", { class: "panel" });
  panel.append(
    roomHeader(room),
    dialogue("Uncle Stewart", "🧓",
      "Wishing is important, but it's not enough on its own. You must take action — and work wisely.",
      "Many people trade their time for money. The problem is, that limits how much you can make and how much free time you have. The secret is to build assets that earn money without you being there every hour of the day.",
      `Here is your challenge, ${firstName()}: within ${SIM_ROUNDS} years, build a passive income of $${SIM_TARGET} a year — enough to cover your cost of living ($${SIM_COST_OF_LIVING}/year) with room to spare. That is financial freedom.`),
  );

  const hud = h("div", { class: "sim-hud" });
  const meterWrap = h("div", { class: "meter-wrap" });
  const energyRow = h("div", { class: "energy-row" });
  const allocRow = h("div", { class: "alloc-row" });
  const shop = h("div", { class: "shop" });
  const logBox = h("div", { class: "sim-log" });
  const actionRow = h("div", { class: "btn-row center" });

  panel.append(hud, meterWrap,
    h("p", { class: "quiz-q", style: "margin-top:18px;" }, "Spend your 4 energy this year:"),
    energyRow, allocRow,
    h("p", { class: "quiz-q", style: "margin-top:18px;" }, "Invest in assets (they pay you every year, forever):"),
    shop, logBox, actionRow);

  function passiveIncome() {
    return SIM_ASSETS.reduce((sum, a) => sum + (sim.owned[a.id] || 0) * a.income, 0);
  }

  function addLog(msg) {
    sim.log.unshift(`Year ${sim.round}: ${msg}`);
    logBox.innerHTML = "";
    sim.log.slice(0, 14).forEach(m => logBox.append(h("p", null, m)));
  }

  function render() {
    const passive = passiveIncome();

    hud.innerHTML = "";
    hud.append(
      hudBox("Year", `${sim.round} / ${SIM_ROUNDS}`),
      hudBox("Cash", `$${sim.cash}`),
      hudBox("Passive income", `$${passive}/yr`),
      hudBox("Knowledge", "🎓".repeat(sim.knowledge) || "—"),
      hudBox("Cost of living", `−$${SIM_COST_OF_LIVING}/yr`),
      hudBox("Freedom target", `$${SIM_TARGET}/yr`),
    );

    meterWrap.innerHTML = "";
    const pct = Math.min(100, Math.round(passive / SIM_TARGET * 100));
    meterWrap.append(
      h("div", { class: "meter-label" },
        h("span", null, "Road to financial freedom"),
        h("span", null, `${pct}%`)),
      h("div", { class: "meter" },
        h("div", { class: "fill" + (pct >= 100 ? " green" : ""), style: `width:${pct}%;` })),
    );

    energyRow.innerHTML = "";
    energyRow.append(h("span", { style: "font-weight:700;font-size:14px;color:var(--navy);" }, "Energy: "));
    for (let i = 0; i < 4; i++) {
      energyRow.append(h("span", { class: "energy-token" + (i < sim.energy ? " full" : "") }, "⚡"));
    }

    allocRow.innerHTML = "";
    allocRow.append(
      h("button", {
        class: "alloc-btn",
        onclick: () => {
          if (sim.energy <= 0) return;
          sim.energy--; sim.cash += SIM_WAGE;
          addLog(`Worked a job shift. +$${SIM_WAGE} (trading time for money).`);
          render();
        },
      }, h("b", null, "💪 Work a job"), h("span", null, `+$${SIM_WAGE} now — trade time for money`)),
      h("button", {
        class: "alloc-btn",
        onclick: () => {
          if (sim.energy <= 0) return;
          sim.energy--; sim.knowledge++;
          addLog("Studied books & courses. +1 🎓 specialized knowledge.");
          render();
        },
      }, h("b", null, "📚 Study & learn"), h("span", null, "+1 🎓 — unlocks better investments")),
    );

    shop.innerHTML = "";
    for (const a of SIM_ASSETS) {
      const owned = sim.owned[a.id] || 0;
      const lockedByKnowledge = sim.knowledge < a.knowledge;
      const canBuy = !lockedByKnowledge && sim.cash >= a.cost;
      const btn = h("button", {
        class: "asset-card" + (lockedByKnowledge ? " locked-asset" : ""),
        disabled: !canBuy,
        onclick: () => {
          if (!canBuy) return;
          sim.cash -= a.cost;
          sim.owned[a.id] = owned + 1;
          addLog(`Bought ${a.name} for $${a.cost}. It now pays $${a.income} every year!`);
          render();
        },
      },
        h("span", { class: "a-emoji" }, a.emoji),
        h("span", { class: "a-name" }, a.name),
        h("span", { class: "a-detail" },
          lockedByKnowledge ? `Needs ${"🎓".repeat(a.knowledge)} knowledge` : `Cost $${a.cost} → earns $${a.income}/yr`),
        owned > 0 ? h("div", { class: "a-owned" }, `Owned: ${owned} (earning $${owned * a.income}/yr)`) : null,
      );
      shop.append(btn);
    }

    actionRow.innerHTML = "";
    actionRow.append(h("button", {
      class: "btn btn-navy",
      onclick: endYear,
    }, sim.energy > 0 ? `End Year ${sim.round} (${sim.energy} ⚡ unused)` : `End Year ${sim.round} →`));
  }

  function hudBox(label, value) {
    return h("div", { class: "hud-box" },
      h("div", { class: "hud-label" }, label),
      h("div", { class: "hud-value" }, value));
  }

  function endYear() {
    const passive = passiveIncome();
    sim.cash += passive;
    sim.cash -= SIM_COST_OF_LIVING;
    addLog(`Assets paid you $${passive} while you slept. Cost of living −$${SIM_COST_OF_LIVING}.`);

    if (passive >= SIM_TARGET) { finish(true); return; }
    if (sim.cash < 0) {
      addLog("You ran out of money! Uncle Stewart covers you this once — let's try again with wiser choices.");
      finish(false);
      return;
    }
    if (sim.round >= SIM_ROUNDS) { finish(passive >= SIM_TARGET); return; }

    sim.round++;
    sim.energy = 4;
    render();
  }

  function finish(won) {
    const passive = passiveIncome();
    modalRoot.innerHTML = "";
    if (won) {
      modalRoot.append(h("div", { class: "overlay" },
        h("div", { class: "key-modal" },
          h("span", { class: "big-key" }, "🕊️"),
          h("h3", null, "Financial Freedom!"),
          h("p", null, `Your assets now earn $${passive} a year — more than your $${SIM_COST_OF_LIVING} cost of living. Your money works for you now, ${firstName()}. You are free to pursue your passions and spend time with the people you love.`),
          h("button", { class: "btn btn-gold", style: "margin-top:16px;", onclick: () => { modalRoot.innerHTML = ""; awardKey("study"); } },
            "✦ Claim the Key of Action"),
        ),
      ));
    } else {
      modalRoot.append(h("div", { class: "overlay" },
        h("div", { class: "key-modal" },
          h("span", { class: "big-key" }, "🌱"),
          h("h3", null, "Not free yet…"),
          h("p", null, `You reached $${passive}/yr of passive income — the target was $${SIM_TARGET}/yr. Uncle Stewart smiles: “Failure is part of the journey to success. Hint: study early to unlock stronger assets, and buy assets as soon as you can afford them — every year they pay you again.”`),
          h("button", { class: "btn btn-gold", style: "margin-top:16px;", onclick: () => { modalRoot.innerHTML = ""; show(roomStudy); } },
            "Try again"),
        ),
      ));
    }
  }

  addLog("You arrive in the study with $50 and a dream.");
  render();
  root.append(panel, backToMap());
}

/* ==========================================================
   ROOM 5 — The Park (Focus and Clarity) — focus game
   ========================================================== */

const FOCUS_GOALS = ["📚", "🎯", "💰", "💡", "🎓"];
const FOCUS_TRAPS = ["📱", "📺", "🎮", "💬"];
const FOCUS_TIME = 30;
const FOCUS_TARGET = 100;

function roomPark(root) {
  const room = ROOMS[4];
  const panel = h("div", { class: "panel" });

  panel.append(
    roomHeader(room),
    dialogue("Uncle Stewart", "🧓",
      "You need to be aware of the danger of distractions. They come in many forms — excessive social media, too much television, time spent with people who don't support your ambitions.",
      `Here in the park, your goals and your distractions will float past you. Catch what moves you forward — let the distractions float on by. Score ${FOCUS_TARGET} points in ${FOCUS_TIME} seconds.`),
    h("p", { class: "quiz-q" },
      "Tap the goals: 📚 🎯 💰 💡 🎓 (+10) — avoid the distractions: 📱 📺 🎮 💬 (−15)"),
  );

  const arena = h("div", { class: "focus-arena" });
  const scoreEl = h("span", null, "Score: 0");
  const timeEl = h("span", null, `⏱ ${FOCUS_TIME}s`);
  arena.append(h("div", { class: "focus-hud" }, scoreEl, timeEl));

  const startBtn = h("button", { class: "btn btn-gold", style: "position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:10;" }, "Start the Focus Challenge");
  arena.append(startBtn);

  let score = 0, timeLeft = FOCUS_TIME, spawner = null, ticker = null, running = false;

  onCleanup(() => { clearInterval(spawner); clearInterval(ticker); });

  startBtn.addEventListener("click", () => {
    startBtn.remove();
    running = true;
    score = 0; timeLeft = FOCUS_TIME;
    scoreEl.textContent = "Score: 0";

    spawner = setInterval(spawnBubble, 650);
    ticker = setInterval(() => {
      timeLeft--;
      timeEl.textContent = `⏱ ${timeLeft}s`;
      if (timeLeft <= 0) endGame();
    }, 1000);
  });

  function spawnBubble() {
    if (!running) return;
    const isGoal = Math.random() < 0.55;
    const emoji = isGoal
      ? FOCUS_GOALS[Math.floor(Math.random() * FOCUS_GOALS.length)]
      : FOCUS_TRAPS[Math.floor(Math.random() * FOCUS_TRAPS.length)];
    const duration = 3.4 + Math.random() * 2.2;
    const bubble = h("div", {
      class: "bubble " + (isGoal ? "goal" : "trap"),
      style: `left:${6 + Math.random() * 80}%;animation-duration:${duration}s;`,
    }, emoji);

    const onHit = (e) => {
      e.preventDefault();
      if (!running) return;
      const delta = isGoal ? 10 : -15;
      score = Math.max(0, score + delta);
      scoreEl.textContent = `Score: ${score}`;
      const rect = arena.getBoundingClientRect();
      const px = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      const py = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
      const pop = h("span", {
        class: "pop-score",
        style: `left:${px}px;top:${py}px;color:${isGoal ? "#1e6b3a" : "#b03a3a"};`,
      }, isGoal ? "+10" : "−15");
      arena.append(pop);
      setTimeout(() => pop.remove(), 700);
      bubble.remove();
    };
    bubble.addEventListener("pointerdown", onHit);
    arena.append(bubble);
    setTimeout(() => bubble.remove(), duration * 1000 + 100);
  }

  function endGame() {
    running = false;
    clearInterval(spawner);
    clearInterval(ticker);
    arena.querySelectorAll(".bubble").forEach(b => b.remove());

    const won = score >= FOCUS_TARGET;
    modalRoot.innerHTML = "";
    modalRoot.append(h("div", { class: "overlay" },
      h("div", { class: "key-modal" },
        h("span", { class: "big-key" }, won ? "🧘" : "🍃"),
        h("h3", null, won ? "Crystal Clarity!" : `Score: ${score}`),
        h("p", null, won
          ? `${score} points! You stayed locked on your goals while the distractions floated by. “It's easier to stay focused when you keep a clear vision of what you want,” Uncle Stewart says proudly.`
          : `You needed ${FOCUS_TARGET} points. Uncle Stewart nods kindly: “Be mindful of your habits. Prioritize what matters, and let the distractions float past. Take a breath — and try again.”`),
        h("button", {
          class: "btn btn-gold", style: "margin-top:16px;",
          onclick: () => {
            modalRoot.innerHTML = "";
            if (won) awardKey("park");
            else show(roomPark);
          },
        }, won ? "✦ Claim the Key of Focus" : "Try again"),
      ),
    ));
  }

  panel.append(arena);
  root.append(panel, backToMap());
}

/* ==========================================================
   ROOM 6 — The Porch (Owner, Not a Loaner) — sorting game
   ========================================================== */

const SORT_ITEMS = [
  { emoji: "🏠", text: "A small rental property that pays you rent every month", owner: true,  why: "An asset that puts money IN your pocket — just like Martin of Elmwood's first investment." },
  { emoji: "🚗", text: "A brand-new car bought with a 7-year loan", owner: false, why: "It loses value while you pay interest — money flows OUT of your pocket." },
  { emoji: "🏪", text: "A small business serving your community", owner: true,  why: "Ownership creates income, jobs, and value for your whole town." },
  { emoji: "💳", text: "A maxed-out credit card from shopping sprees", owner: false, why: "High-interest debt is the classic loaner's trap — a cycle that's hard to break." },
  { emoji: "📈", text: "Shares in a stock fund that grow over time", owner: true,  why: "You own a piece of real companies that work for you." },
  { emoji: "🏝️", text: "A luxury vacation paid for with borrowed money", owner: false, why: "A week of fun, years of payments. Borrowing for consumption builds debt, not wealth." },
  { emoji: "🛍️", text: "An online store selling products you created", owner: true,  why: "You build it once and it can earn while you sleep." },
  { emoji: "👟", text: "Designer sneakers bought on a payment plan", owner: false, why: "If you must finance fashion, you can't afford it — and it earns you nothing." },
  { emoji: "📚", text: "A course that teaches you a valuable skill", owner: true,  why: "Investing in your own education pays dividends for life." },
  { emoji: "💸", text: "A payday loan to cover last weekend's fun", owner: false, why: "The most expensive money in the world. A loaner's quicksand." },
];

function roomPorch(root) {
  const room = ROOMS[5];
  let idx = 0, correct = 0;
  const items = [...SORT_ITEMS].sort(() => Math.random() - 0.5);

  const panel = h("div", { class: "panel" });
  panel.append(
    roomHeader(room),
    h("p", { class: "narration" }, "One evening, watching the sunset from the porch, Uncle Stewart tells you the story of Martin of Elmwood — a hardworking man who read a book called “Be an Owner, Not a Loaner” and changed his life. Instead of buying a new car on loan, Martin bought a small rental property… and went on to build financial freedom for his whole town."),
    dialogue("Uncle Stewart", "🧓",
      "Owners buy things that PUT money in their pockets. Loaners borrow for things that TAKE money out.",
      `Let's see if you can tell the difference, ${firstName()}. Sort at least 8 of 10 correctly.`),
  );

  const cardWrap = h("div");
  const progress = h("p", { class: "sort-progress" });
  const verdictWrap = h("div");
  panel.append(cardWrap, verdictWrap, progress);

  function renderCard() {
    const item = items[idx];
    cardWrap.innerHTML = "";
    verdictWrap.innerHTML = "";
    progress.textContent = `Card ${idx + 1} of ${items.length} · Correct so far: ${correct}`;

    cardWrap.append(
      h("div", { class: "sort-card" },
        h("div", { class: "s-emoji" }, item.emoji),
        h("div", { class: "s-text" }, item.text),
      ),
      h("div", { class: "btn-row center" },
        h("button", { class: "btn btn-gold", onclick: () => answer(true) }, "🦅 Owner move"),
        h("button", { class: "btn btn-navy", onclick: () => answer(false) }, "⛓️ Loaner trap"),
      ),
    );
  }

  function answer(saidOwner) {
    const item = items[idx];
    const right = saidOwner === item.owner;
    if (right) correct++;
    verdictWrap.innerHTML = "";
    verdictWrap.append(
      h("div", { class: "verdict " + (right ? "ok" : "no") },
        (right ? "✓ Correct! " : "✗ Not quite. ") + item.why),
      h("div", { class: "btn-row center" },
        h("button", {
          class: "btn btn-sm btn-ghost",
          onclick: () => {
            idx++;
            if (idx >= items.length) finish();
            else renderCard();
          },
        }, idx + 1 >= items.length ? "See your result →" : "Next card →"),
      ),
    );
    cardWrap.querySelectorAll(".btn-row .btn").forEach(b => b.disabled = true);
    progress.textContent = `Card ${idx + 1} of ${items.length} · Correct so far: ${correct}`;
  }

  function finish() {
    const won = correct >= 8;
    modalRoot.innerHTML = "";
    modalRoot.append(h("div", { class: "overlay" },
      h("div", { class: "key-modal" },
        h("span", { class: "big-key" }, won ? "🦅" : "🔁"),
        h("h3", null, `${correct} / ${items.length} correct`),
        h("p", null, won
          ? "“That's right,” Uncle Stewart says with a proud smile. “By being an owner, you create multiple streams of income, benefit from your assets growing in value, and take control of your financial future — just like Martin of Elmwood.”"
          : "Uncle Stewart chuckles warmly: “It takes practice to spot the difference. Remember — owners buy things that pay THEM. Loaners pay interest on things that fade. Watch another sunset with me and try again.”"),
        h("button", {
          class: "btn btn-gold", style: "margin-top:16px;",
          onclick: () => {
            modalRoot.innerHTML = "";
            if (won) awardKey("porch");
            else show(roomPorch);
          },
        }, won ? "✦ Claim the Key of Ownership" : "Try again"),
      ),
    ));
  }

  renderCard();
  root.append(panel, backToMap());
}

/* ==========================================================
   ROOM 7 — The Living Room (Specialized Knowledge) — Goldie's story
   ========================================================== */

const GOLDIE_STEPS = [
  {
    narration: "Once upon a time, in a small village nestled between rolling hills, lived a young farmer named Goldie. He dreamed of becoming successful and wealthy. One day at the market, he overhears people praising a wise old man named Cousin Cash…",
    q: "What should Goldie do?",
    options: [
      { text: "Visit Cousin Cash and humbly ask for his guidance", right: true, why: "Seeking out mentors is how wisdom is passed on — just as Richard sought Uncle Stewart." },
      { text: "Assume a wise man would never talk to a simple farmer", right: false, why: "Goldie almost made this mistake! But Cousin Cash welcomed him warmly. Never let doubt stop you from asking." },
      { text: "Wait for success to find him on the farm", right: false, why: "Success rarely comes looking for you. Goldie had to take the first step." },
    ],
  },
  {
    narration: "Cousin Cash welcomes Goldie and listens to his dreams. He leans forward and says: “Goldie, the key to success lies in acquiring specialized knowledge.”",
    q: "What IS specialized knowledge?",
    options: [
      { text: "Deep expertise in a specific field that lets you create more value and solve complex problems", right: true, why: "Exactly. It goes beyond general education — it's what sets successful people apart." },
      { text: "Knowing a little bit about everything", right: false, why: "General knowledge is fine, but it's DEPTH in your chosen field that sets you apart." },
      { text: "A secret that only rich people are told", right: false, why: "There's no secret club — specialized knowledge is available to anyone willing to learn." },
    ],
  },
  {
    narration: "Inspired, Goldie decides to master his own field: agriculture.",
    q: "How should Goldie acquire his specialized knowledge?",
    options: [
      { text: "Research innovative techniques, study soil and crops, and experiment with new methods", right: true, why: "That's what he did — countless hours of study, plus real experiments on his own farm." },
      { text: "Copy exactly what every other farmer does", right: false, why: "Copying the average gets average results. Goldie went deeper than anyone around him." },
      { text: "Quit farming and look for something easier", right: false, why: "Mastery came from going deeper into his field, not abandoning it." },
    ],
  },
  {
    narration: "Goldie's knowledge grows. His crop yields soar. Now he faces a choice about what to do with what he's learned…",
    q: "What does a true master do with specialized knowledge?",
    options: [
      { text: "Share his findings with the other farmers and lift the whole village", right: true, why: "His knowledge transformed not just his farm but the entire village — better yields, better profits, a thriving community." },
      { text: "Keep it secret so only he profits", right: false, why: "Hoarding knowledge shrinks its power. Sharing it made Goldie respected far and wide — and opened new doors." },
      { text: "Stop learning — he knows enough now", right: false, why: "Goldie kept learning, venturing into business and investing. Mastery never stands still." },
    ],
  },
  {
    narration: "Years pass. Goldie opens an agricultural supply store, invests in local businesses, and the village prospers. People travel from far away to seek his advice.",
    q: "What is the final lesson of Goldie's story?",
    options: [
      { text: "Specialized knowledge, continually deepened and generously shared, creates lasting success", right: true, why: "Goldie achieved his dreams AND transformed the lives of everyone around him — and stayed grateful to the mentor who showed him the way." },
      { text: "Luck is the real reason some people succeed", right: false, why: "Nothing in Goldie's story was luck — it was study, work, and generosity, repeated for years." },
      { text: "Farming is the best path to wealth", right: false, why: "The field doesn't matter — the DEPTH does. Goldie's principle works in any field, including yours." },
    ],
  },
];

function roomLiving(root) {
  const room = ROOMS[6];
  let step = 0;

  const panel = h("div", { class: "panel" });
  panel.append(
    roomHeader(room),
    dialogue("Uncle Stewart", "🧓",
      "One warm evening, you ask about something you read in Think and Grow Rich — specialized knowledge.",
      "Let me tell you a story. Guide young Goldie through it, and the lesson will be yours forever."),
  );

  const storyWrap = h("div");
  panel.append(storyWrap);

  function renderStep() {
    const s = GOLDIE_STEPS[step];
    storyWrap.innerHTML = "";
    storyWrap.append(
      h("p", { class: "narration" }, s.narration),
      h("p", { class: "quiz-q" }, s.q),
    );
    const opts = h("div", { class: "quiz-opts" });
    const shuffled = [...s.options].sort(() => Math.random() - 0.5);
    for (const opt of shuffled) {
      const btn = h("button", { class: "quiz-opt" }, opt.text);
      btn.addEventListener("click", () => {
        if (opts.dataset.done) return;
        if (opt.right) {
          opts.dataset.done = "1";
          btn.classList.add("right");
          btn.append(h("span", { class: "why", style: "display:block;font-weight:400;font-size:13px;margin-top:6px;" }, "✓ " + opt.why));
          storyWrap.append(h("div", { class: "btn-row center" },
            h("button", {
              class: "btn btn-gold btn-sm",
              onclick: () => {
                step++;
                if (step >= GOLDIE_STEPS.length) {
                  awardKey("living");
                } else renderStep();
              },
            }, step + 1 >= GOLDIE_STEPS.length ? "✦ Claim the Key of Knowledge" : "Continue the story →"),
          ));
        } else {
          btn.classList.add("wrong", "shake");
          btn.append(h("span", { class: "why", style: "display:block;font-weight:400;font-size:13px;margin-top:6px;" }, "✗ " + opt.why));
          setTimeout(() => btn.classList.remove("shake"), 450);
        }
      });
      opts.append(btn);
    }
    storyWrap.append(opts);
    if (step > 0) storyWrap.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  renderStep();
  root.append(panel, backToMap());
}

/* ==========================================================
   ROOM 8 — The Open Road (Richard's Journey) — resilience scenarios
   ========================================================== */

const ROAD_SCENARIOS = [
  {
    setup: "You're working on a big school project, and you hit a problem you just can't solve. You've been stuck for hours and you're about to give up.",
    q: "What do you do?",
    options: [
      { text: "Ask your teacher for help and guidance", right: true, why: "Asking for help isn't weakness — it's a sign of strength and humility. Richard's teacher helped him solve it AND understand it more deeply." },
      { text: "Give up — it clearly wasn't meant to be", right: false, why: "Richard nearly did. But every expert was once stuck exactly where you are." },
      { text: "Pretend it's finished and hope nobody notices", right: false, why: "Hiding a problem never solves it — and you lose the lesson inside it." },
    ],
  },
  {
    setup: "Months into your journey, you face setback after setback. You feel discouraged and overwhelmed, and a voice inside whispers: “Why bother?”",
    q: "How do you push through?",
    options: [
      { text: "Remember WHY you started — your goals and your vision for your life", right: true, why: "“Keeping those things in mind can help you stay motivated and focused, even when things get tough,” Uncle Stewart said." },
      { text: "Lower your dream to something easier", right: false, why: "Setbacks are inevitable — shrinking your dream every time you hit one leaves you with no dream at all." },
      { text: "Wait until motivation magically returns", right: false, why: "Motivation follows action, not the other way around. Vision pulls you forward when feelings won't." },
    ],
  },
  {
    setup: "Your first real attempt at your dream fails — publicly. Some people around you say “I told you so.”",
    q: "What's the master's response?",
    options: [
      { text: "Analyze what went wrong, learn the lessons, and try again smarter", right: true, why: "Exactly what Uncle Stewart did with his restaurant. “Failure is not the opposite of success — it's part of the journey to success.”" },
      { text: "Never take a risk like that again", right: false, why: "Wisdom comes from experience — and experience requires risk. Avoiding all risk avoids all growth." },
      { text: "Blame the people who didn't support you", right: false, why: "Blame feels good for a day and costs you the lesson forever." },
    ],
  },
  {
    setup: "Years later, you've become skilled and respected in your field. Your old school calls: will you come speak to the next generation of students?",
    q: "What do you do?",
    options: [
      { text: "Accept with gratitude — and share everything you've learned", right: true, why: "Richard did exactly this. Watching the spark ignite in the students' eyes, he felt a deep sense of fulfillment — the journey comes full circle when you light the way for others." },
      { text: "Decline — your secrets are your advantage", right: false, why: "A master's knowledge multiplies when shared. Hoarding it helps no one, including you." },
      { text: "Accept, but only talk about your successes", right: false, why: "Your failures are the most valuable part of the story — they're the map around the potholes." },
    ],
  },
];

function roomRoad(root) {
  const room = ROOMS[7];
  let idx = 0;

  const panel = h("div", { class: "panel" });
  panel.append(
    roomHeader(room),
    h("p", { class: "narration" },
      "The morning has come to leave the mansion. Uncle Stewart walks you to the gate, a proud smile on his face."),
    dialogue("Uncle Stewart", "🧓",
      `${firstName()}, you've grown tremendously during your time here. But the true test of your knowledge comes from applying it in the real world.`,
      "The path to success is never a straight line. There will be challenges and setbacks. Show me you're ready for them."),
  );

  const wrap = h("div");
  panel.append(wrap);

  function renderScenario() {
    const s = ROAD_SCENARIOS[idx];
    wrap.innerHTML = "";
    wrap.append(
      h("p", { class: "sort-progress" }, `Milestone ${idx + 1} of ${ROAD_SCENARIOS.length} on the open road`),
      h("p", { class: "narration" }, s.setup),
      h("p", { class: "quiz-q" }, s.q),
    );
    const opts = h("div", { class: "quiz-opts" });
    const shuffled = [...s.options].sort(() => Math.random() - 0.5);
    for (const opt of shuffled) {
      const btn = h("button", { class: "quiz-opt" }, opt.text);
      btn.addEventListener("click", () => {
        if (opts.dataset.done) return;
        if (opt.right) {
          opts.dataset.done = "1";
          btn.classList.add("right");
          btn.append(h("span", { style: "display:block;font-weight:400;font-size:13px;margin-top:6px;" }, "✓ " + opt.why));
          wrap.append(h("div", { class: "btn-row center" },
            h("button", {
              class: "btn btn-gold btn-sm",
              onclick: () => {
                idx++;
                if (idx >= ROAD_SCENARIOS.length) awardKey("road");
                else renderScenario();
              },
            }, idx + 1 >= ROAD_SCENARIOS.length ? "✦ Claim the Key of Resilience" : "Walk on →"),
          ));
        } else {
          btn.classList.add("wrong", "shake");
          btn.append(h("span", { style: "display:block;font-weight:400;font-size:13px;margin-top:6px;" }, "✗ " + opt.why));
          setTimeout(() => btn.classList.remove("shake"), 450);
        }
      });
      opts.append(btn);
    }
    wrap.append(opts);
    if (idx > 0) wrap.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  renderScenario();
  root.append(panel, backToMap());
}

/* ==========================================================
   ROOM 9 — The Legacy Hall (Building a Legacy) — allocation
   ========================================================== */

const LEGACY_CATS = [
  { id: "savings",  emoji: "🏦", name: "Emergency Savings",  desc: "Your safety net — protects everything else you build.", factor: 1.3 },
  { id: "stocks",   emoji: "📈", name: "Stock Portfolio",    desc: "A diverse foundation of stocks and bonds, growing steadily.", factor: 2.2 },
  { id: "rental",   emoji: "🏠", name: "Rental Property",    desc: "Real estate that pays passive income, like Richard's first rental.", factor: 2.6 },
  { id: "business", emoji: "🛍️", name: "Start a Business",   desc: "An online store selling what you're passionate about.", factor: 3.0 },
  { id: "education",emoji: "🎓", name: "Your Education",     desc: "Books, courses, and mentors — the asset nobody can take from you.", factor: 2.8 },
  { id: "giving",   emoji: "🤝", name: "Mentoring & Giving", desc: "Lift others as you climb. A ripple effect of success in your community.", factor: 2.0 },
];

const LEGACY_POT = 10;   // ten $1,000 chips

function roomLegacy(root) {
  const room = ROOMS[8];
  const alloc = Object.fromEntries(LEGACY_CATS.map(c => [c.id, 0]));

  const panel = h("div", { class: "panel" });
  panel.append(
    roomHeader(room),
    dialogue("Uncle Stewart", "🧓",
      "The years have flown by, and look at you now. You've worked, learned, and built. One question remains — the question of legacy.",
      `You have $10,000 to plant for the next ten years. A wise builder spreads seeds across many fields — and never forgets to lift others along the way. Allocate it, ${firstName()}.`),
  );

  const pot = h("div", { class: "pot" });
  const grid = h("div", { class: "alloc-grid" });
  panel.append(pot, grid);

  function allocated() { return Object.values(alloc).reduce((a, b) => a + b, 0); }

  function render() {
    pot.textContent = `💰 Remaining to allocate: $${(LEGACY_POT - allocated()) * 1000}`;
    grid.innerHTML = "";
    for (const cat of LEGACY_CATS) {
      grid.append(h("div", { class: "legacy-cat" },
        h("div", { class: "l-head" }, h("span", null, cat.emoji), h("span", null, cat.name)),
        h("div", { class: "l-desc" }, cat.desc),
        h("div", { class: "l-controls" },
          h("button", {
            class: "step-btn", disabled: alloc[cat.id] <= 0,
            onclick: () => { alloc[cat.id]--; render(); },
          }, "−"),
          h("span", { class: "l-amount" }, `$${alloc[cat.id] * 1000}`),
          h("button", {
            class: "step-btn", disabled: allocated() >= LEGACY_POT,
            onclick: () => { alloc[cat.id]++; render(); },
          }, "+"),
        ),
      ));
    }
    btnRow.innerHTML = "";
    btnRow.append(h("button", {
      class: "btn btn-gold",
      disabled: allocated() < LEGACY_POT,
      onclick: simulate,
    }, allocated() < LEGACY_POT ? `Allocate all $${(LEGACY_POT - allocated()) * 1000} first` : "Plant the seeds — fast-forward 10 years ⏩"));
  }

  const btnRow = h("div", { class: "btn-row center" });
  panel.append(btnRow);

  function simulate() {
    const categoriesUsed = LEGACY_CATS.filter(c => alloc[c.id] > 0).length;
    const total = LEGACY_CATS.reduce((sum, c) => sum + alloc[c.id] * 1000 * c.factor, 0);
    const diversified = categoriesUsed >= 3;
    const gaveBack = alloc.giving > 0;
    const investedInSelf = alloc.education > 0;

    const lines = [];
    lines.push(`Ten years later, your $10,000 has grown to about $${Math.round(total).toLocaleString()}.`);
    if (diversified) lines.push("Because you diversified across " + categoriesUsed + " fields, no single setback could break you — just as Uncle Stewart taught after his restaurant.");
    else lines.push("But everything sat in only " + categoriesUsed + ` field${categoriesUsed > 1 ? "s" : ""} — one bad season nearly wiped you out. Uncle Stewart's voice echoes: “Never put all your resources into one venture.”`);
    if (investedInSelf) lines.push("Your investment in your own education multiplied everything else — specialized knowledge opened doors money alone never could.");
    if (gaveBack) lines.push("And the seeds you planted in others grew tallest of all: the people you mentored started businesses, families thrived, and your community prospered — a ripple effect of success, just like Richard's.");
    else lines.push("Yet something feels incomplete. Wealth that lifts no one else is a mansion with empty rooms. There is still time to mentor, to give, to light the way.");

    const trueWin = diversified && gaveBack;

    modalRoot.innerHTML = "";
    modalRoot.append(h("div", { class: "overlay" },
      h("div", { class: "key-modal" },
        h("span", { class: "big-key" }, trueWin ? "🌳" : "🌱"),
        h("h3", null, trueWin ? "A Living Legacy" : "Seeds Planted…"),
        ...lines.map(l => h("p", { style: "margin-top:8px;" }, l)),
        h("button", {
          class: "btn btn-gold", style: "margin-top:16px;",
          onclick: () => {
            modalRoot.innerHTML = "";
            if (trueWin) awardKey("legacy");
            else show(roomLegacy);
          },
        }, trueWin ? "✦ Claim the Key of Legacy" : "Replant with wiser hands"),
      ),
    ));
  }

  render();
  root.append(panel, backToMap());
}

/* ==========================================================
   SCREEN: Mastery Certificate
   ========================================================== */

function certificateScreen(root) {
  const today = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

  root.append(
    h("h1", { class: "title" }, "The Master’s Hall"),
    h("p", { class: "subtitle" }, "Nine rooms. Nine lessons. Nine keys. The journey is complete — and just beginning."),
    h("div", { class: "certificate" },
      h("div", { class: "crest" }, "🏆"),
      h("div", { class: "cert-head" }, "Certificate of Mastery"),
      h("h2", null, "From Student to Master"),
      h("p", { class: "cert-body" }, "This certifies that"),
      h("div", null, h("span", { class: "cert-name" }, state.name || "A Dreamer")),
      h("p", { class: "cert-body" },
        `has walked every room of Uncle Stewart's mansion, collected all nine keys, and learned the lessons of ambition, learning, desire, action, focus, ownership, knowledge, resilience, and legacy — all in pursuit of the dream: “${stripEmoji(state.dream)}.”`),
      h("div", { class: "cert-keys" }, ROOMS.map(r => r.keyEmoji).join(" ")),
      h("p", { class: "cert-body", style: "font-style:italic;" },
        "“Keep dreaming, keep striving, and above all, keep believing in yourself.”"),
      h("div", { class: "cert-date" }, `Awarded on ${today}`),
      h("div", { class: "cert-sign" }, "— Uncle Stewart & Chante Earl"),
    ),
    h("div", { class: "btn-row center" },
      h("button", { class: "btn btn-gold", onclick: () => window.print() }, "🖨️ Print / save certificate"),
      h("button", { class: "btn btn-navy", onclick: () => show(mapScreen) }, "Return to the mansion"),
    ),
    h("div", { class: "panel", style: "text-align:center;" },
      h("p", { style: "font-size:15.5px;line-height:1.6;" },
        "Loved the journey? It's all from the book ",
        h("strong", null, "“From Student to Master: An Inspiring Journey to Wealth and Success”"),
        " by Chante Earl — read the full story of Richard and Uncle Stewart, and go deeper into every lesson."),
    ),
    backToMap(),
  );
}

/* ---------------- Room registry & boot ---------------- */

const ROOM_SCREENS = {
  mirror: roomMirror,
  library: roomLibrary,
  garden: roomGarden,
  study: roomStudy,
  park: roomPark,
  porch: roomPorch,
  living: roomLiving,
  road: roomRoad,
  legacy: roomLegacy,
};

show(state.started && state.name ? mapScreen : introScreen);
