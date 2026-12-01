const LIGHTNESS_BANDS = [
  { lMin: 85, lMax: 91, sMin: 22, sMax: 50 },
  { lMin: 68, lMax: 76, sMin: 34, sMax: 70 },
  { lMin: 46, lMax: 54, sMin: 42, sMax: 72 },
  { lMin: 32, lMax: 40, sMin: 42, sMax: 80 },
  { lMin: 17, lMax: 25, sMin: 30, sMax: 66 }
];

const DARK_INK = "#1B1F24";
const LIGHT_INK = "#FFFFFF";

const state = {
  modes: [],
  activeMode: "analogous",
  pendingMode: null,
  colors: ["#EEE8DF", "#D8A38C", "#B6363F", "#87294D", "#551B45"],
  locked: [false, false, false, false, false],
  view: "palette",
  darkPreview: false,
  history: [],
  historyIndex: -1
};

const els = {
  swatchesGrid: document.getElementById("swatches-grid"),
  modesList: document.getElementById("modes-list"),
  modeCaption: document.getElementById("mode-caption"),
  mobileModeBtn: document.getElementById("mobile-mode-btn"),
  mobileModeHint: document.getElementById("mobile-mode-hint"),
  mobileModeName: document.getElementById("mobile-mode-name"),
  generateBtn: document.getElementById("generate-btn"),
  undoBtn: document.getElementById("undo-btn"),
  redoBtn: document.getElementById("redo-btn"),
  tabPalette: document.getElementById("tab-palette"),
  tabPreview: document.getElementById("tab-preview"),
  panelPreview: document.getElementById("panel-preview"),
  darkPreviewBtn: document.getElementById("dark-preview-btn"),
  copyPaletteBtn: document.getElementById("copy-palette-btn"),
  copyPaletteMenu: document.getElementById("copy-palette-menu"),
  previewCssVar: document.getElementById("preview-css-var"),
  previewHexList: document.getElementById("preview-hex-list"),
  toast: document.getElementById("toast"),
  srAnnouncer: document.getElementById("sr-announcer"),
  fellsidePage: document.getElementById("fellside-page"),
  fellsideFooter: document.getElementById("fellside-footer")
};

let toastTimer = null;

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function normalizeHue(h) {
  return ((h % 360) + 360) % 360;
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function rgbToHex(r, g, b) {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(h, s, l) {
  h = normalizeHue(h);
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function hexToHsl(hex) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHsl(r, g, b);
}

function getLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(hex1, hex2) {
  const l1 = getLuminance(hex1);
  const l2 = getLuminance(hex2);
  const brightest = Math.max(l1, l2);
  const darkest = Math.min(l1, l2);
  return (brightest + 0.05) / (darkest + 0.05);
}

function getBestInk(bgHex) {
  return getContrastRatio(bgHex, DARK_INK) >= getContrastRatio(bgHex, LIGHT_INK)
    ? DARK_INK
    : LIGHT_INK;
}

function getChroma(hex) {
  const { r, g, b } = hexToRgb(hex);
  return Math.max(r, g, b) - Math.min(r, g, b);
}

function showToast(message) {
  clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.classList.remove("is-hidden");
  toastTimer = setTimeout(() => {
    els.toast.classList.add("is-hidden");
  }, 2600);
}

function announce(message) {
  els.srAnnouncer.textContent = "";
  setTimeout(() => {
    els.srAnnouncer.textContent = message;
  }, 40);
}

function buildHues(mode, baseHue) {
  if (mode === "random") {
    const hues = [randInt(0, 359)];
    while (hues.length < 5) {
      const candidate = randInt(0, 359);
      const farEnough = hues.every((h) => {
        const diff = Math.abs(h - candidate);
        return Math.min(diff, 360 - diff) >= 35;
      });
      if (farEnough) hues.push(candidate);
    }
    return hues;
  }

  if (mode === "monochrome") {
    return [baseHue, baseHue, baseHue, baseHue, baseHue];
  }

  if (mode === "analogous") {
    return [
      normalizeHue(baseHue - 40),
      normalizeHue(baseHue - 20),
      baseHue,
      normalizeHue(baseHue + 20),
      normalizeHue(baseHue + 40)
    ];
  }

  if (mode === "complementary") {
    const opp = normalizeHue(baseHue + 180);
    return [baseHue, baseHue, baseHue, opp, opp];
  }

  const t1 = baseHue;
  const t2 = normalizeHue(baseHue + 120);
  const t3 = normalizeHue(baseHue + 240);
  return [t1, t1, t2, t2, t3];
}

function createCandidatePalette(mode) {
  const firstLockedIndex = state.locked.findIndex(Boolean);
  const baseHue =
    firstLockedIndex !== -1 && mode !== "random"
      ? hexToHsl(state.colors[firstLockedIndex]).h
      : randInt(0, 359);

  const hues = buildHues(mode, baseHue);
  const result = new Array(5);

  for (let i = 0; i < 5; i++) {
    if (state.locked[i]) {
      result[i] = state.colors[i];
    } else {
      const band = LIGHTNESS_BANDS[i];
      const l = randInt(band.lMin, band.lMax);
      const s = randInt(band.sMin, band.sMax);
      result[i] = hslToHex(hues[i], s, l);
    }
  }

  return result;
}

function hasSimilarNeighbors(colors) {
  for (let i = 0; i < colors.length - 1; i++) {
    if (state.locked[i] && state.locked[i + 1]) continue;
    if (getContrastRatio(colors[i], colors[i + 1]) < 1.18) return true;
  }
  return false;
}

function generatePalette() {
  if (state.locked.every(Boolean)) {
    showToast("All five colours are locked. Unlock one to get new colours.");
    return;
  }

  const modeToUse = state.pendingMode || state.activeMode;
  state.activeMode = modeToUse;
  state.pendingMode = null;

  let nextColors = createCandidatePalette(modeToUse);
  let attempts = 0;
  while (hasSimilarNeighbors(nextColors) && attempts < 25) {
    nextColors = createCandidatePalette(modeToUse);
    attempts++;
  }

  state.colors = nextColors;
  pushHistory();
  renderAll();

  const lockedCount = state.locked.filter(Boolean).length;
  const suffix = lockedCount > 0 ? ` ${lockedCount} locked.` : "";
  announce(`New colours: ${state.colors.join(", ")}.${suffix}`);
}

function pushHistory() {
  const snapshot = {
    colors: [...state.colors],
    mode: state.activeMode
  };
  state.history = state.history.slice(0, state.historyIndex + 1);
  state.history.push(snapshot);
  state.historyIndex = state.history.length - 1;
  updateHistoryButtons();
}

function undo() {
  if (state.historyIndex <= 0) return;
  state.historyIndex--;
  const entry = state.history[state.historyIndex];
  state.colors = [...entry.colors];
  state.activeMode = entry.mode;
  state.pendingMode = null;
  renderAll();
  announce("Undone.");
}

function redo() {
  if (state.historyIndex >= state.history.length - 1) return;
  state.historyIndex++;
  const entry = state.history[state.historyIndex];
  state.colors = [...entry.colors];
  state.activeMode = entry.mode;
  state.pendingMode = null;
  renderAll();
  announce("Redone.");
}

function updateHistoryButtons() {
  els.undoBtn.disabled = state.historyIndex <= 0;
  els.redoBtn.disabled = state.historyIndex >= state.history.length - 1;
}

function computePreviewJobs() {
  const indexed = state.colors.map((hex, index) => ({
    hex,
    index,
    lum: getLuminance(hex),
    chroma: getChroma(hex)
  }));

  const byLightness = [...indexed].sort((a, b) => b.lum - a.lum);
  const lightest = byLightness[0];
  const darkest = byLightness[4];
  const middle = byLightness.slice(1, 4);

  const cards = middle[0];
  const remainingTwo = middle.slice(1);
  remainingTwo.sort((a, b) => b.chroma - a.chroma);
  const buttons = remainingTwo[0];
  const footer = remainingTwo[1];

  const page = state.darkPreview ? darkest : lightest;
  const text = state.darkPreview ? lightest : darkest;

  const jobsByIndex = {};
  jobsByIndex[page.index] = "Page";
  jobsByIndex[cards.index] = "Cards";
  jobsByIndex[buttons.index] = "Buttons";
  jobsByIndex[footer.index] = "Footer";
  jobsByIndex[text.index] = "Text";

  return {
    page: page.hex,
    text: text.hex,
    cards: cards.hex,
    buttons: buttons.hex,
    footer: footer.hex,
    jobsByIndex
  };
}

function pickSurfaceText(surfaceHex, pageHex, textHex) {
  const cPage = getContrastRatio(surfaceHex, pageHex);
  const cText = getContrastRatio(surfaceHex, textHex);
  const best = cPage >= cText ? pageHex : textHex;
  if (getContrastRatio(surfaceHex, best) >= 4.5) return best;
  return getBestInk(surfaceHex);
}

function applyColors(jobs) {
  document.querySelectorAll(".dot").forEach((dot, idx) => {
    dot.style.backgroundColor = state.colors[idx];
  });

  els.fellsidePage.style.backgroundColor = jobs.page;
  els.fellsidePage.style.color = jobs.text;

  const cardText = pickSurfaceText(jobs.cards, jobs.page, jobs.text);
  document.querySelectorAll(".walk-card").forEach((card) => {
    card.style.backgroundColor = jobs.cards;
    card.style.color = cardText;
  });

  const btnText = pickSurfaceText(jobs.buttons, jobs.page, jobs.text);
  document.querySelectorAll(".fellside-btn").forEach((btn) => {
    btn.style.backgroundColor = jobs.buttons;
    btn.style.color = btnText;
  });

  const footerText = pickSurfaceText(jobs.footer, jobs.page, jobs.text);
  els.fellsideFooter.style.backgroundColor = jobs.footer;
  els.fellsideFooter.style.color = footerText;
}

function syncUrl() {
  const params = new URLSearchParams();
  params.set("mode", state.activeMode);
  params.set("colors", state.colors.map((c) => c.replace("#", "")).join("-"));
  window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
}

function loadFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode");
  const rawColors = params.get("colors");
  if (mode && state.modes.some((m) => m.id === mode)) {
    state.activeMode = mode;
  }
  if (rawColors) {
    const parts = rawColors.split("-").map((c) => `#${c.toUpperCase()}`);
    if (parts.length === 5 && parts.every((c) => /^#[0-9A-F]{6}$/.test(c))) {
      state.colors = parts;
    }
  }
}

async function copyText(text, successMsg, failMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
    return true;
  } catch {
    showToast(failMsg);
    return false;
  }
}

function renderSwatches(jobs) {
  els.swatchesGrid.innerHTML = "";
  state.colors.forEach((hex, index) => {
    const ink = getBestInk(hex);
    const isLocked = state.locked[index];

    const card = document.createElement("div");
    card.className = "swatch";
    card.style.backgroundColor = hex;
    card.style.color = ink;

    const top = document.createElement("div");
    top.className = "swatch-top";

    const lockBtn = document.createElement("button");
    lockBtn.type = "button";
    lockBtn.className = isLocked ? "lock-btn locked" : "lock-btn";
    lockBtn.textContent = isLocked ? "Locked" : "Lock";
    lockBtn.addEventListener("click", () => {
      state.locked[index] = !state.locked[index];
      renderAll();
    });
    top.appendChild(lockBtn);

    if (state.view === "preview") {
      const roleTag = document.createElement("span");
      roleTag.className = "swatch-role";
      roleTag.textContent = jobs.jobsByIndex[index];
      top.appendChild(roleTag);
    }

    const hexBtn = document.createElement("button");
    hexBtn.type = "button";
    hexBtn.className = "hex-btn";
    hexBtn.textContent = hex;
    hexBtn.addEventListener("click", async () => {
      const ok = await copyText(hex, `Copied ${hex}`, `Couldn't copy ${hex}. Try again.`);
      if (ok) {
        hexBtn.textContent = `${hex} ✓`;
        setTimeout(() => {
          hexBtn.textContent = hex;
        }, 1200);
      }
    });

    card.appendChild(top);
    card.appendChild(hexBtn);
    els.swatchesGrid.appendChild(card);
  });
}

function renderModes() {
  const selectedId = state.pendingMode || state.activeMode;
  els.modesList.innerHTML = "";

  state.modes.forEach((mode) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = mode.id === selectedId ? "mode-option selected" : "mode-option";
    btn.textContent = mode.name;

    btn.addEventListener("mouseenter", () => {
      els.modeCaption.textContent = `${mode.name}: ${mode.description}`;
    });

    btn.addEventListener("mouseleave", () => {
      updateCaption();
    });

    btn.addEventListener("click", () => {
      state.pendingMode = mode.id;
      renderModes();
      updateCaption();
      announce(`${mode.name} picked. Generate to use it.`);
    });

    els.modesList.appendChild(btn);
  });

  const currentModeObj = state.modes.find((m) => m.id === selectedId);
  if (currentModeObj) {
    els.mobileModeName.textContent = currentModeObj.name;
    els.mobileModeHint.textContent = state.pendingMode ? "Tap Generate" : "Palette type";
  }
}

function updateCaption() {
  if (state.pendingMode) {
    els.modeCaption.textContent = "Press Generate to use it";
    return;
  }
  const activeObj = state.modes.find((m) => m.id === state.activeMode);
  if (activeObj) {
    els.modeCaption.textContent = activeObj.description;
  }
}

function renderAll() {
  const jobs = computePreviewJobs();
  applyColors(jobs);
  renderSwatches(jobs);
  renderModes();
  updateCaption();
  updateHistoryButtons();
  syncUrl();

  els.previewCssVar.textContent = `--color-1: ${state.colors[0]};`;
  els.previewHexList.textContent = `${state.colors.slice(0, 3).join(", ")}…`;

  const isPreview = state.view === "preview";
  document.body.classList.toggle("preview-active", isPreview);
  els.panelPreview.classList.toggle("is-hidden", !isPreview);
  els.darkPreviewBtn.classList.toggle("is-hidden", !isPreview);
  els.tabPalette.classList.toggle("active", !isPreview);
  els.tabPreview.classList.toggle("active", isPreview);
}

function switchView(nextView) {
  state.view = nextView;
  renderAll();
  if (nextView === "preview") {
    const jobs = computePreviewJobs();
    const darkSuffix = state.darkPreview ? ", set dark" : "";
    announce(
      `A sample web page in your colours: ${jobs.page} for the page, ${jobs.text} for text, ${jobs.cards} for cards, ${jobs.buttons} for buttons and ${jobs.footer} for the footer${darkSuffix}.`
    );
  }
}

function bindEvents() {
  els.generateBtn.addEventListener("click", generatePalette);
  els.undoBtn.addEventListener("click", undo);
  els.redoBtn.addEventListener("click", redo);

  els.tabPalette.addEventListener("click", () => switchView("palette"));
  els.tabPreview.addEventListener("click", () => switchView("preview"));

  els.darkPreviewBtn.addEventListener("click", () => {
    state.darkPreview = !state.darkPreview;
    renderAll();
    const jobs = computePreviewJobs();
    const darkSuffix = state.darkPreview ? ", set dark" : "";
    announce(
      `A sample web page in your colours: ${jobs.page} for the page, ${jobs.text} for text, ${jobs.cards} for cards, ${jobs.buttons} for buttons and ${jobs.footer} for the footer${darkSuffix}.`
    );
  });

  els.copyPaletteBtn.addEventListener("click", () => {
    els.copyPaletteMenu.classList.toggle("is-hidden");
  });

  els.copyPaletteMenu.addEventListener("click", async (e) => {
    const item = e.target.closest("[data-copy-type]");
    if (!item) return;
    const type = item.dataset.copyType;
    els.copyPaletteMenu.classList.add("is-hidden");

    if (type === "css") {
      const cssVars = state.colors.map((c, i) => `--color-${i + 1}: ${c};`).join("\n");
      await copyText(cssVars, "Copied as CSS variables", "Couldn't copy the palette. Try again.");
    } else if (type === "hex") {
      await copyText(state.colors.join(", "), "Copied as hex codes", "Couldn't copy the palette. Try again.");
    } else if (type === "link") {
      await copyText(window.location.href, "Copied a link to this palette", "Couldn't copy the palette. Try again.");
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".copy-wrapper")) {
      els.copyPaletteMenu.classList.add("is-hidden");
    }
  });

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
      return;
    }

    if (e.code === "Space" && tag !== "BUTTON" && tag !== "INPUT" && tag !== "SELECT") {
      e.preventDefault();
      generatePalette();
    }
  });
}

async function init() {
  try {
    const res = await fetch("./data.json");
    const data = await res.json();
    state.modes = data.modes || [];
    if (data.firstPalette) {
      state.activeMode = data.firstPalette.mode || "analogous";
      state.colors = data.firstPalette.colors || state.colors;
    }
  } catch {
    state.modes = [
      { id: "random", name: "Random", description: "Anything goes, a surprise every time" },
      { id: "monochrome", name: "Monochrome", description: "One colour, from light to dark" },
      { id: "analogous", name: "Analogous", description: "Calm colours that sit side by side" },
      { id: "complementary", name: "Complementary", description: "A colour and its opposite, for strong contrast" },
      { id: "triadic", name: "Triadic", description: "A bold mix built from three far-apart colours" }
    ];
  }

  loadFromUrl();
  pushHistory();
  bindEvents();
  renderAll();
}

init();