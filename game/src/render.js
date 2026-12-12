// Rendering: aurora scenery, hand-drawn SVG passengers, fanned cards,
// the branching rail map, and every screen (title/combat/map/reward/shop/
// rest/event/end). Pure string templates + event delegation in main.js.
"use strict";

const ICONS = {
  shovel: "M32 6 L44 20 L34 34 L24 26 Z M28 30 L12 52 M8 48 L18 58",
  shield: "M32 6 L52 14 V32 C52 46 44 54 32 60 C20 54 12 46 12 32 V14 Z",
  flare: "M32 58 V34 M32 10 L36 24 L50 18 L40 30 L52 34 L38 38 L44 50 L32 40 L20 50 L26 38 L12 34 L24 30 L14 18 L28 24 Z",
  flame: "M32 6 C40 20 50 26 50 40 A18 18 0 1 1 14 40 C14 28 24 22 32 6 Z",
  coal: "M14 44 L24 18 L44 12 L54 34 L44 54 L20 56 Z M24 18 L34 36 L54 34 M34 36 L44 54",
  lantern: "M26 10 H38 M32 10 V16 M20 22 H44 L48 48 H16 Z M32 28 a7 9 0 1 0 .1 0 M16 54 H48",
  gear: "M32 14 a18 18 0 1 0 .1 0 M32 26 a6 6 0 1 0 .1 0 M32 6 V14 M32 50 V58 M6 32 H14 M50 32 H58 M14 14 L20 20 M44 44 L50 50 M50 14 L44 20 M20 44 L14 50",
  whistle: "M8 38 H40 a14 14 0 1 1 -14 14 H8 Z M40 38 V24 H52 V38 M22 44 a4 4 0 1 0 .1 0",
  ticket: "M8 20 H56 V30 a6 6 0 0 0 0 12 V44 H8 V42 a6 6 0 0 0 0-12 Z M40 24 V40",
  ash: "M16 52 C10 36 22 30 20 16 C32 24 30 34 38 24 C44 34 54 36 50 50 C40 58 24 58 16 52 Z",
  comet: "M44 8 a12 12 0 1 0 12 12 A12 12 0 0 0 44 8 Z M36 24 L12 48 M42 30 L22 52 M30 18 L10 34",
  map: "M10 14 L24 8 L40 14 L54 8 V50 L40 56 L24 50 L10 56 Z M24 8 V50 M40 14 V56",
  heart: "M32 56 C10 40 8 22 20 14 C28 9 32 16 32 20 C32 16 36 9 44 14 C56 22 54 40 32 56 Z",
  train: "M16 8 H48 V40 H16 Z M16 28 H48 M24 48 L18 58 M40 48 L46 58 M24 18 a3 3 0 1 0 .1 0 M40 18 a3 3 0 1 0 .1 0",
  bolt: "M36 4 L14 38 H30 L26 60 L50 24 H34 Z",
  eye: "M4 32 C14 14 50 14 60 32 C50 50 14 50 4 32 Z M32 22 a10 10 0 1 0 .1 0",
  gauge: "M10 46 a24 24 0 0 1 44 0 M32 46 L44 26 M14 50 H50 M32 46 a4 4 0 1 0 .1 0",
  snow: "M32 6 V58 M12 18 L52 46 M52 18 L12 46 M32 6 L24 14 M32 6 L40 14 M32 58 L24 50 M32 58 L40 50",
  key: "M22 42 a14 14 0 1 1 14-14 M32 32 L56 8 M46 18 L54 26 M38 26 L46 34",
  star: "M32 4 L39 24 L60 24 L43 37 L49 58 L32 45 L15 58 L21 37 L4 24 L25 24 Z",
  bell: "M32 8 a4 4 0 1 0 .1 0 M18 44 C18 28 22 16 32 16 C42 16 46 28 46 44 L52 52 H12 Z M27 58 a5 5 0 0 0 10 0",
};

function iconSvg(name, size = 40, color = "currentColor") {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[name] || ICONS.star}"/></svg>`;
}

function scenerySvg(mood = "night") {
  const stars = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 173) % 1280, y = (i * 97) % 300, r = (i % 3) * 0.7 + 0.8;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#dfefff" opacity="${0.35 + (i % 5) * 0.13}"/>`;
  }).join("");
  return `<svg class="scenery" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#071426"/><stop offset="0.55" stop-color="#0d2b3e"/><stop offset="1" stop-color="#123a3a"/>
      </linearGradient>
      <linearGradient id="aurora" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#2ee6a8" stop-opacity="0"/><stop offset="0.3" stop-color="#2ee6a8" stop-opacity="0.55"/>
        <stop offset="0.6" stop-color="#7c5cff" stop-opacity="0.45"/><stop offset="1" stop-color="#ff7ad9" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="moon" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#fff7d6"/><stop offset="0.8" stop-color="#ffe9a8"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>${stars}
    <path d="M-40 150 C240 40 420 210 700 110 C940 26 1120 130 1340 60 L1340 150 C1080 230 900 120 660 205 C420 290 200 190 -40 250 Z" fill="url(#aurora)"/>
    <path d="M-40 210 C300 110 520 260 820 170 C1040 104 1180 180 1340 130 L1340 190 C1120 250 940 170 700 240 C460 310 220 240 -40 300 Z" fill="url(#aurora)" opacity="0.55"/>
    <circle cx="1120" cy="105" r="72" fill="url(#moon)"/><circle cx="1120" cy="105" r="34" fill="#fff3c4"/>
    <path d="M0 470 L180 330 L330 440 L500 310 L680 450 L850 340 L1030 460 L1180 360 L1280 430 V720 H0 Z" fill="#0a2233"/>
    <path d="M148 364 L180 330 L214 364 L194 352 L180 364 L164 350 Z M466 346 L500 310 L536 346 L514 334 L500 346 L484 332 Z M818 374 L850 340 L884 374 L864 362 L850 374 L834 360 Z" fill="#cfe9f5" opacity="0.85"/>
    <path d="M0 540 L260 450 L520 530 L800 450 L1060 535 L1280 470 V720 H0 Z" fill="#071a26"/>
    ${Array.from({ length: 26 }, (_, i) => {
      const x = (i * 211) % 1280, y = 500 + ((i * 53) % 90), s = 0.7 + (i % 4) * 0.25;
      return `<path d="M${x} ${y} l${13 * s} ${-42 * s} l${13 * s} ${42 * s} Z M${x + 4 * s} ${y - 16 * s} l${9 * s} ${-30 * s} l${9 * s} ${30 * s} Z" fill="#0d2f2b"/>`;
    }).join("")}
    <rect y="612" width="1280" height="108" fill="#05121c"/>
    <path d="M0 648 H1280 M0 676 H1280" stroke="#3d5a6b" stroke-width="5"/>
    ${Array.from({ length: 22 }, (_, i) => `<rect x="${i * 60 + 8}" y="640" width="34" height="8" rx="3" fill="#274b3a" transform="rotate(-2 ${i * 60} 644)"/>`).join("")}
    ${mood === "title" ? trainSvg(240, 470, 1.55) : ""}
  </svg>`;
}

function trainSvg(x, y, s) {
  const windows = Array.from({ length: 7 }, (_, i) =>
    `<rect x="${150 + i * 62}" y="26" width="42" height="34" rx="7" fill="#ffd166" opacity="${i === 3 ? 0.55 : 0.95}"/>`).join("");
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M96 6 C70 -34 120 -44 104 -78 C140 -52 150 -20 128 8 Z" fill="#dff4ff" opacity="0.5"/>
    <rect x="0" y="18" width="120" height="76" rx="14" fill="#17394d"/>
    <rect x="14" y="-16" width="62" height="40" rx="9" fill="#1d4a63"/>
    <rect x="26" y="-6" width="36" height="24" rx="5" fill="#ffd166"/>
    <rect x="88" y="-34" width="20" height="34" rx="5" fill="#0e2a3c"/>
    <circle cx="16" cy="58" r="13" fill="#ffe9a8"/><circle cx="16" cy="58" r="26" fill="#ffe9a8" opacity="0.22"/>
    <rect x="128" y="8" width="470" height="86" rx="16" fill="#14405a"/>
    <rect x="128" y="8" width="470" height="18" rx="9" fill="#0e2a3c"/>
    ${windows}
    <rect x="128" y="76" width="470" height="10" fill="#ffd166" opacity="0.8"/>
    ${[40, 92, 180, 300, 430, 545].map((cx) => `<circle cx="${cx}" cy="104" r="17" fill="#0a1c29" stroke="#5b7d90" stroke-width="5"/>`).join("")}
  </g>`;
}

function conductorSvg(size = 150) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 160 160" class="actor-art">
    <ellipse cx="80" cy="148" rx="46" ry="9" fill="#000" opacity="0.35"/>
    <path d="M48 146 L56 92 H104 L112 146 Z" fill="#17506e"/>
    <path d="M56 92 L80 118 L104 92 L96 146 H64 Z" fill="#0f3a52"/>
    <rect x="74" y="100" width="12" height="34" rx="4" fill="#ffd166"/>
    <circle cx="80" cy="66" r="27" fill="#f2c79b"/>
    <path d="M52 58 a28 24 0 0 1 56 0 Z" fill="#123a52"/>
    <rect x="44" y="54" width="72" height="11" rx="5" fill="#0c2a3e"/>
    <rect x="52" y="38" width="56" height="9" rx="4" fill="#ffd166"/>
    <circle cx="70" cy="68" r="3.4" fill="#17303f"/><circle cx="90" cy="68" r="3.4" fill="#17303f"/>
    <path d="M70 80 Q80 87 90 80" stroke="#17303f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="77" r="5" fill="#f0a08a" opacity="0.7"/><circle cx="100" cy="77" r="5" fill="#f0a08a" opacity="0.7"/>
    <path d="M104 100 L132 78" stroke="#f2c79b" stroke-width="11" stroke-linecap="round"/>
    <g transform="translate(126 52)"><rect x="-11" y="0" width="22" height="30" rx="5" fill="#2a1c10" stroke="#ffd166" stroke-width="3"/><circle cx="0" cy="15" r="8" fill="#ffd166"/><circle cx="0" cy="15" r="17" fill="#ffd166" opacity="0.25"/></g>
    <path d="M56 102 L36 124" stroke="#f2c79b" stroke-width="11" stroke-linecap="round"/>
    <rect x="18" y="118" width="30" height="20" rx="4" fill="#fff3d6" transform="rotate(-14 33 128)"/>
    <circle cx="33" cy="128" r="5" fill="none" stroke="#c2543a" stroke-width="3"/>
  </svg>`;
}

function foeSvg(foe, size = 170) {
  const { art, hue } = foe.def;
  const body = `hsl(${hue} 55% 46%)`, dark = `hsl(${hue} 60% 28%)`, light = `hsl(${hue} 85% 78%)`;
  const eyes = (x1, x2, y, r = 5) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff7d6"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff7d6"/><circle cx="${x1}" cy="${y + 1}" r="${r * 0.45}" fill="#14222e"/><circle cx="${x2}" cy="${y + 1}" r="${r * 0.45}" fill="#14222e"/>`;
  let inner = "";
  if (art === "wraith") inner = `
    <path d="M80 14 C112 14 124 46 120 84 L128 140 L104 122 L88 144 L72 122 L54 144 L42 120 L34 140 L42 82 C38 44 50 14 80 14Z" fill="${body}" opacity="0.94"/>
    <path d="M54 44 a26 22 0 0 1 52 0 l-6 30 a22 18 0 0 1-40 0Z" fill="${dark}"/>${eyes(68, 92, 58, 6)}
    <ellipse cx="80" cy="82" rx="8" ry="11" fill="#0b1620"/>
    <rect x="98" y="96" width="40" height="26" rx="5" fill="#fff3d6" transform="rotate(16 118 109)"/>
    <path d="M106 104 h24 M106 113 h18" stroke="#c2543a" stroke-width="4" stroke-linecap="round"/>`;
  else if (art === "moth") inner = `
    <ellipse cx="38" cy="66" rx="36" ry="24" fill="${light}" opacity="0.85" transform="rotate(-28 38 66)"/>
    <ellipse cx="122" cy="66" rx="36" ry="24" fill="${light}" opacity="0.85" transform="rotate(28 122 66)"/>
    <ellipse cx="44" cy="104" rx="28" ry="17" fill="${body}" opacity="0.8" transform="rotate(24 44 104)"/>
    <ellipse cx="116" cy="104" rx="28" ry="17" fill="${body}" opacity="0.8" transform="rotate(-24 116 104)"/>
    <ellipse cx="80" cy="88" rx="24" ry="42" fill="${dark}"/>
    <circle cx="80" cy="48" r="21" fill="${body}"/>${eyes(71, 89, 46, 6)}
    <path d="M68 30 C54 12 42 12 34 20 M92 30 C106 12 118 12 126 20" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="80" cy="86" r="15" fill="#ffd166"/><circle cx="80" cy="86" r="28" fill="#ffd166" opacity="0.25"/>`;
  else if (art === "hound") inner = `
    <path d="M34 104 C30 70 58 54 92 58 L122 40 C140 32 152 46 146 62 L132 88 C138 112 124 132 96 134 L52 134 C38 128 36 118 34 104Z" fill="${body}"/>
    <path d="M112 44 L104 14 L128 30 M132 48 L140 20 L148 44" fill="${dark}"/>
    ${eyes(122, 140, 62, 5)}
    <path d="M128 82 L146 78 L140 94 L132 84 L124 96 Z" fill="#fff7d6"/>
    <path d="M40 82 C18 74 12 52 24 38" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <rect x="52" y="128" width="15" height="24" rx="6" fill="${dark}"/><rect x="102" y="128" width="15" height="24" rx="6" fill="${dark}"/>
    <path d="M58 66 q10 14 2 28 M82 62 q10 16 2 32" stroke="#ffd166" stroke-width="5" fill="none" opacity="0.8"/>`;
  else if (art === "porter") inner = `
    <rect x="46" y="58" width="68" height="82" rx="18" fill="${body}"/>
    <circle cx="80" cy="42" r="25" fill="${light}"/>
    <path d="M54 34 a26 20 0 0 1 52 0Z" fill="${dark}"/><rect x="48" y="32" width="64" height="9" rx="4" fill="${dark}"/>
    ${eyes(70, 90, 44, 4.5)}<path d="M70 58 H90" stroke="#17303f" stroke-width="4" stroke-linecap="round"/>
    <rect x="104" y="88" width="46" height="40" rx="7" fill="#8a5a33"/><rect x="104" y="104" width="46" height="7" fill="#ffd166"/>
    <rect x="12" y="98" width="38" height="32" rx="6" fill="#6e4525"/><rect x="12" y="111" width="38" height="6" fill="#ffd166"/>
    <circle cx="80" cy="92" r="7" fill="#ffd166"/><circle cx="80" cy="114" r="7" fill="#ffd166"/>`;
  else if (art === "chef") inner = `
    <ellipse cx="80" cy="104" rx="42" ry="42" fill="#f4ead8"/>
    <circle cx="80" cy="58" r="27" fill="#f2c79b"/>
    <path d="M52 42 C38 16 62 4 74 16 C82 2 104 8 102 24 C120 30 112 48 100 46 L56 48 C46 48 44 42 52 42Z" fill="#fffdf4"/>
    ${eyes(69, 91, 58, 5)}<path d="M62 74 Q80 64 98 74 Q80 84 62 74Z" fill="#4a2c20"/>
    <path d="M112 92 L142 62" stroke="#f2c79b" stroke-width="12" stroke-linecap="round"/>
    <path d="M140 40 L152 66 L132 70 Z" fill="#cfe3ee"/>
    <ellipse cx="38" cy="116" rx="26" ry="9" fill="#cfe3ee"/><path d="M22 114 a16 13 0 0 1 32 0Z" fill="#9fb8c8"/>`;
  else if (art === "twin") inner = `
    ${[-34, 34].map((dx) => `<g transform="translate(${dx} 0)">
      <path d="M80 148 L88 92 H112 L118 148Z" fill="${dark}" transform="translate(-20 0)"/>
      <circle cx="80" cy="66" r="24" fill="#e8f6ff"/>
      <path d="M56 58 a24 20 0 0 1 48 0Z" fill="${body}"/><rect x="50" y="54" width="60" height="10" rx="5" fill="${dark}"/>
      <circle cx="71" cy="68" r="4" fill="#14222e"/><circle cx="89" cy="68" r="4" fill="#14222e"/>
      <path d="M70 82 Q80 76 90 82" stroke="#14222e" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    </g>`).join("")}
    <rect x="62" y="104" width="36" height="24" rx="5" fill="#fff3d6" transform="rotate(-8 80 116)"/>
    <path d="M70 112 h20 M70 120 h14" stroke="#c2543a" stroke-width="4" stroke-linecap="round"/>`;
  else if (art === "golem") inner = `
    <rect x="34" y="52" width="92" height="92" rx="24" fill="${body}"/>
    <rect x="52" y="14" width="56" height="48" rx="16" fill="${dark}"/>
    <rect x="70" y="-2" width="20" height="22" rx="5" fill="#3a3f4a"/>
    <circle cx="80" cy="38" r="15" fill="#ffd166"/><circle cx="80" cy="38" r="27" fill="#ffd166" opacity="0.3"/>
    ${eyes(62, 98, 34, 4)}
    <rect x="8" y="66" width="30" height="66" rx="14" fill="${dark}"/><rect x="122" y="66" width="30" height="66" rx="14" fill="${dark}"/>
    <circle cx="80" cy="98" r="24" fill="#2a1c10" stroke="#ffd166" stroke-width="6"/>
    <path d="M66 104 C74 88 86 88 94 104 C86 112 74 112 66 104Z" fill="#ff8c42"/>
    <path d="M48 132 h64" stroke="#ffd166" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 12"/>`;
  else inner = `
    <path d="M80 6 L96 44 L138 30 L112 64 L146 84 L108 92 L122 138 L86 112 L80 150 L70 112 L36 138 L50 90 L12 82 L48 62 L22 28 L64 44Z" fill="${body}" opacity="0.9"/>
    <path d="M80 30 C108 30 118 58 114 92 L120 146 L98 128 L84 148 L70 126 L54 146 L46 94 C42 58 54 30 80 30Z" fill="${dark}"/>
    <path d="M56 52 a24 20 0 0 1 48 0 l-5 26 a20 16 0 0 1-38 0Z" fill="#0d2b26"/>${eyes(68, 92, 64, 6)}
    <path d="M44 22 L58 2 L72 20 L84 0 L94 20 L110 4 L112 30 L48 30Z" fill="#ffd166"/>
    <path d="M112 96 L142 66" stroke="${light}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="146" cy="60" r="11" fill="#2ee6a8"/><circle cx="146" cy="60" r="22" fill="#2ee6a8" opacity="0.3"/>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 160 160" class="actor-art foe-art">
    <ellipse cx="80" cy="150" rx="48" ry="9" fill="#000" opacity="0.35"/>${inner}</svg>`;
}

// ---------- shared pieces ----------
function hpBar(hp, max, cls = "") {
  const pct = clamp((hp / max) * 100, 0, 100);
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${max}</span></div>`;
}

function statusChips(list) {
  return list.filter(([, v]) => v > 0)
    .map(([label, v, cls]) => `<span class="chip ${cls}">${label} ${v}</span>`).join("");
}

function cardHtml(card, opts = {}) {
  const def = CARDS[card.id];
  const c = G && G.combat;
  const affordable = !c || def.cost <= c.steam;
  const selected = c && c.selected === card.uid;
  const rot = opts.rot || 0, lift = opts.lift || 0;
  return `<button class="card rarity-${def.rarity} ${affordable ? "" : "unaffordable"} ${selected ? "selected" : ""} ${opts.small ? "card-small" : ""}"
      style="--hue:${def.hue}; transform: rotate(${rot}deg) translateY(${lift}px)"
      ${opts.act ? `data-act="${opts.act}" data-uid="${card.uid}" data-id="${card.id}"` : ""}
      title="${esc(def.name)} — ${esc(cardText(card.id, card.up).replace(/<[^>]+>/g, ""))}">
    <span class="card-cost" title="Steam cost">${def.cost}</span>
    <span class="card-name">${esc(def.name)}${card.up ? "+" : ""}</span>
    <span class="card-art">${iconSvg(def.art, opts.small ? 34 : 52, `hsl(${def.hue} 85% 82%)`)}</span>
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${cardText(card.id, card.up)}</span>
  </button>`;
}

function topBar() {
  const stations = G.map.length;
  const dots = G.map.map((floor, i) => {
    const type = floor[0].type;
    const cls = i < G.visited.length ? "done" : i === G.visited.length ? "now" : "";
    return `<span class="route-dot ${cls}" title="Station ${i + 1}">${type === "boss" ? "♛" : i + 1}</span>`;
  }).join('<span class="route-line"></span>');
  const relics = G.relics.map((r) =>
    `<span class="relic" title="${esc(RELICS[r].name)}: ${esc(RELICS[r].text)}">${iconSvg(RELICS[r].icon, 20, "#ffd166")}</span>`).join("");
  return `<header id="topbar">
    <div class="brand">🚂 Last Train to Aurora</div>
    <div class="top-hp"><span class="heart">♥</span>${hpBar(G.hp, G.maxHp, "top")}</div>
    <div class="top-stat" title="Gold">◉ <b>${G.gold}</b></div>
    <button class="top-btn" data-act="deck" title="View your deck (D)">🂡 Deck <b>${G.deck.length}</b></button>
    <div class="relics">${relics || '<span class="relic-none">no relics yet</span>'}</div>
    <div class="route" title="Route to the Aurora Terminus (${stations} stations)">${dots}</div>
    <button class="top-btn" data-act="help" title="How to play">?</button>
    <button class="top-btn" data-act="sound" title="Toggle sound">${Sound.muted ? "🔇" : "🔊"}</button>
  </header>`;
}

function floatersHtml(target) {
  return G.floaters.filter((f) => f.target === target)
    .map((f) => `<span class="floater ${f.cls}">${esc(f.text)}</span>`).join("");
}

// ---------- screens ----------
function titleScreen() {
  return `<div class="screen title-screen">${scenerySvg("title")}
    <div class="title-box">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER · ONE NIGHT · NINE STATIONS</div>
      <h1>Last Train<br>to <span>Aurora</span></h1>
      <p class="title-sub">You are the conductor of the midnight line. Build your deck,
      spend <b>Steam</b>, read every passenger's <b>intent</b>, choose your route
      through the branching rail map — and punch the Aurora Warden's ticket at the end of the line.</p>
      <div class="title-actions">
        <button class="btn btn-big" data-act="new-run">▶ Board the train — new run</button>
        <button class="btn btn-ghost" data-act="help">How to play</button>
      </div>
      <div class="title-meta">Keyboard + mouse · 1–9 play cards · E ends turn · D views deck
      ${G && G.best ? ` · Best run: ${G.best.stations} stations${G.best.won ? " · reached Aurora ★" : ""}` : ""}</div>
    </div>
  </div>`;
}

function combatScreen() {
  const c = G.combat;
  const foes = c.foes.map((foe) => {
    const move = foe.def.moves[foe.moveIdx % foe.def.moves.length];
    const targetable = c.selected !== null && foe.hp > 0;
    return `<div class="foe ${foe.hp <= 0 ? "dead" : ""} ${targetable ? "targetable" : ""}"
        style="--scale:${foe.def.scale}" ${targetable ? `data-act="target" data-slot="${foe.slot}"` : ""}>
      ${floatersHtml(foe.slot)}
      <div class="intent intent-${move.kind}" title="${esc(intentTitle(move))}">${intentLabel(move, foe)}</div>
      ${foeSvg(foe, Math.round(180 * foe.def.scale))}
      <div class="actor-name">${esc(foe.def.name)}${foe.def.elite ? " ★" : ""}${foe.def.boss ? " ♛" : ""}</div>
      ${hpBar(foe.hp, foe.maxHp)}
      <div class="chips">${statusChips([
        ["🛡 Block", foe.block, "block"], ["Soot", foe.soot, "soot"],
        ["Exposed", foe.exposed, "hex"], ["Shaken", foe.shaken, "hex"], ["Might", foe.might, "might"],
      ])}</div>
    </div>`;
  }).join("");
  const hand = c.hand.map((card, i) => {
    const mid = (c.hand.length - 1) / 2;
    return cardHtml(card, { act: "card", rot: (i - mid) * 3.2, lift: Math.abs(i - mid) * 6 - 16 });
  }).join("");
  const tonics = G.tonics.map((t, i) =>
    `<button class="tonic" data-act="tonic" data-i="${i}" title="${t === "heal" ? "Cocoa Tonic: heal 12 HP" : "Steam Tonic: +2 Steam"}">${t === "heal" ? "☕" : "♨"}</button>`).join("");
  return `<div class="screen">${scenerySvg()}${topBar()}
    <div class="arena">
      <div class="player-side">
        ${floatersHtml("player")}
        ${conductorSvg(188)}
        <div class="actor-name">You — the Conductor</div>
        ${hpBar(G.hp, G.maxHp)}
        <div class="chips">${statusChips([
          ["🛡 Block", c.block, "block"], ["Might", c.might, "might"],
          ["Shaken", c.shaken, "hex"], ["Exposed", c.exposed, "hex"],
          ["Draw+", c.powers.draw, "might"], ["Thorns", c.powers.thorns, "might"],
        ])}</div>
        <div class="tonics">${tonics}</div>
      </div>
      <div class="foe-side">${foes}</div>
      <div class="combat-log">${G.log.map((l) => `<div>${esc(l)}</div>`).join("")}</div>
      <div class="turn-badge">Turn ${c.turn} · ${c.nodeType === "boss" ? "♛ Aurora Terminus" : c.nodeType === "elite" ? "★ Elite" : "Battle"}</div>
      ${c.selected !== null ? '<div class="target-hint">Choose a target →</div>' : ""}
      ${G.message ? `<div class="message">${esc(G.message)}</div>` : ""}
    </div>
    <div class="hand-row">
      <div class="pile" title="Draw pile">
        <div class="pile-card draw-pile">${iconSvg("train", 34, "#bfe6ff")}<b>${c.drawPile.length}</b></div>
        <span>Draw</span>
      </div>
      <div class="steam-orb" title="Steam: spend it to play cards. Refills each turn.">
        <div class="steam-num">${c.steam}<small>/${c.maxSteam}</small></div><span>STEAM</span>
        <div class="steam-pips">${Array.from({ length: Math.max(c.maxSteam, c.steam) }, (_, i) =>
          `<i class="${i < c.steam ? "on" : ""}"></i>`).join("")}</div>
      </div>
      <div class="hand">${hand || '<div class="hand-empty">Hand empty — end your turn (E)</div>'}</div>
      <div class="hand-right">
        <button class="btn btn-end" data-act="end-turn" ${G.busy ? "disabled" : ""}>End Turn ⏭<small>E</small></button>
        <div class="pile" title="Discard pile">
          <div class="pile-card discard-pile">${iconSvg("ticket", 30, "#ffd9a8")}<b>${c.discard.length}</b></div>
          <span>Discard</span>
        </div>
        ${c.exhaustPile.length ? `<div class="exhaust-note">Exhausted: ${c.exhaustPile.length}</div>` : ""}
      </div>
    </div>
  </div>`;
}

function mapScreen() {
  const W = 880, H = 520;
  const pos = (node) => {
    const x = 70 + node.floor * ((W - 140) / (G.map.length - 1));
    const floor = G.map[node.floor];
    const y = H / 2 + (node.lane - (floor.length - 1) / 2) * 150;
    return { x, y };
  };
  const reachable = new Set(reachableNodes().map((n) => n.id));
  let links = "", nodes = "";
  for (const floor of G.map) for (const node of floor) {
    const a = pos(node);
    for (const id of node.links) {
      const b = pos(findNode(G.map, id));
      const active = G.at === node.id || (!G.at && node.floor === 0);
      links += `<path d="M${a.x} ${a.y} C ${a.x + 46} ${a.y}, ${b.x - 46} ${b.y}, ${b.x} ${b.y}"
        class="map-link ${active && reachable.has(id) ? "live" : ""} ${node.done ? "travelled" : ""}"/>`;
    }
  }
  for (const floor of G.map) for (const node of floor) {
    const p = pos(node);
    const info = NODE_INFO[node.type];
    const isHere = G.at === node.id;
    const canGo = reachable.has(node.id);
    nodes += `<g class="map-node node-${node.type} ${canGo ? "reachable" : ""} ${node.done ? "done" : ""} ${isHere ? "here" : ""}"
        transform="translate(${p.x} ${p.y})" ${canGo ? `data-act="node" data-id="${node.id}"` : ""}>
      <title>${info.label} — ${info.blurb}</title>
      ${canGo ? '<circle r="34" class="pulse"/>' : ""}
      <circle r="26" class="node-disc"/>
      <text y="8" class="node-icon">${info.icon}</text>
      <text y="46" class="node-label">${info.label}</text>
      ${isHere ? '<text y="-40" class="node-train">🚂</text>' : ""}
    </g>`;
  }
  const deckCounts = {};
  G.deck.forEach((c) => { deckCounts[c.id] = (deckCounts[c.id] || 0) + 1; });
  const deckList = Object.entries(deckCounts).sort((a, b) => CARDS[a[0]].cost - CARDS[b[0]].cost)
    .map(([id, n]) => `<div class="mini-row"><span class="mini-cost">${CARDS[id].cost}</span>${esc(CARDS[id].name)}<b>×${n}</b></div>`).join("");
  return `<div class="screen">${scenerySvg()}${topBar()}
    <div class="map-layout">
      <aside class="panel map-side">
        <h2>Choose your route</h2>
        <p class="muted">${G.at ? `Departing ${esc(STATION_NAMES[Math.min(G.visited.length - 1, 7)] || "the last station")}.` : "The train waits at Ember Junction."}
        Every line ends at the <b>Aurora Terminus ♛</b> — the map of rooms that ends the run.</p>
        <div class="legend">${Object.entries(NODE_INFO).map(([k, v]) =>
          `<div><span class="legend-icon node-${k}">${v.icon}</span>${v.label}</div>`).join("")}</div>
        <h3>Your deck (${G.deck.length})</h3>
        <div class="mini-deck">${deckList}</div>
        <button class="btn btn-ghost" data-act="deck">View full deck (D)</button>
      </aside>
      <div class="panel map-panel">
        <div class="map-title">🗺 The Midnight Line — ${G.visited.length} of ${G.map.length} stations travelled</div>
        <svg class="rail-map" viewBox="0 0 ${W} ${H}">${links}${nodes}</svg>
        <div class="map-hint">Click a glowing station to travel there. ★ Elites drop relics · ☾ rest to heal or upgrade · ◉ shops take gold.</div>
      </div>
    </div>
  </div>`;
}

function rewardScreen() {
  const r = G.reward;
  return `<div class="screen">${scenerySvg()}${topBar()}
    <div class="center-panel panel">
      <h2>🎟 Ticket punched!</h2>
      <p class="reward-line">You collect <b class="gold">◉ ${r.gold} gold</b>
      ${r.relic ? ` and claim the <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : "."}</p>
      <p class="muted">Add one card to your deck, or travel light:</p>
      <div class="choice-row">${r.choices.map((id) => cardHtml(mkCard(id), { act: "reward-card" })).join("")}</div>
      <button class="btn btn-ghost" data-act="reward-skip">Skip — keep the deck lean</button>
    </div>
  </div>`;
}

function shopScreen() {
  const s = G.shop;
  const cardOffers = s.cards.map((offer, i) => `<div class="offer ${offer.sold ? "sold" : ""}">
      ${cardHtml(mkCard(offer.id), {})}
      <button class="btn" data-act="buy-card" data-i="${i}" ${offer.sold || G.gold < offer.price ? "disabled" : ""}>
      ${offer.sold ? "Sold" : `◉ ${offer.price}`}</button></div>`).join("");
  return `<div class="screen">${scenerySvg()}${topBar()}
    <div class="center-panel panel wide">
      <h2>◉ Station Shop <span class="muted">— “Everything must go before Aurora!”</span></h2>
      <p class="muted">You carry <b class="gold">◉ ${G.gold} gold</b>. Cards join your deck for the rest of the run.</p>
      <div class="choice-row">${cardOffers}</div>
      <div class="shop-extras">
        ${s.relic ? `<button class="btn btn-ghost" data-act="buy-relic" ${s.relic.sold || G.gold < s.relic.price ? "disabled" : ""}>
          ${iconSvg(RELICS[s.relic.id].icon, 18, "#ffd166")} ${esc(RELICS[s.relic.id].name)} — ${esc(RELICS[s.relic.id].text)} · ◉ ${s.relic.price}${s.relic.sold ? " (sold)" : ""}</button>` : ""}
        <button class="btn btn-ghost" data-act="buy-tonic" ${s.tonic.sold || G.gold < s.tonic.price ? "disabled" : ""}>☕ Tonic (heal 12 or +2 Steam) · ◉ ${s.tonic.price}${s.tonic.sold ? " (sold)" : ""}</button>
        <button class="btn btn-ghost" data-act="buy-heal" ${s.heal.sold || G.gold < s.heal.price || G.hp >= G.maxHp ? "disabled" : ""}>♥ Hot meal (+16 HP) · ◉ ${s.heal.price}${s.heal.sold ? " (sold)" : ""}</button>
      </div>
      <button class="btn btn-big" data-act="leave">Back to the map →</button>
    </div>
  </div>`;
}

function restScreen() {
  const healAmt = Math.floor(G.maxHp * 0.3);
  const upgradeable = G.deck.filter((c) => !c.up);
  let body = "";
  if (G.restMode === "upgrade") {
    body = `<p class="muted">Choose a card to upgrade for the rest of the run:</p>
      <div class="deck-grid">${upgradeable.map((c) => cardHtml(c, { act: "upgrade-card", small: true })).join("") || '<p class="muted">Every card is already upgraded.</p>'}</div>
      <button class="btn btn-ghost" data-act="rest-back">← Back</button>`;
  } else {
    body = `<div class="choice-row">
      <button class="rest-choice" data-act="rest-heal"><span class="rest-icon">☾</span><b>Sleep</b><span>Heal ${healAmt} HP (${G.hp} → ${Math.min(G.maxHp, G.hp + healAmt)})</span></button>
      <button class="rest-choice" data-act="rest-upgrade"><span class="rest-icon">⬆</span><b>Tinker</b><span>Upgrade one card in your deck (${upgradeable.length} available)</span></button>
    </div>`;
  }
  return `<div class="screen">${scenerySvg()}${topBar()}
    <div class="center-panel panel wide">
      <h2>☾ Rest Berth</h2>
      <p class="muted">The carriage rocks gently. Outside, the aurora hums like a far-off choir.</p>
      ${body}
    </div>
  </div>`;
}

function eventScreen() {
  const ev = G.event;
  return `<div class="screen">${scenerySvg()}${topBar()}
    <div class="center-panel panel">
      <h2>? ${esc(ev.title)}</h2>
      <p class="event-text">${esc(ev.text)}</p>
      ${G.eventResult
        ? `<p class="event-result">${esc(G.eventResult)}</p><button class="btn btn-big" data-act="leave">Back to the map →</button>`
        : `<div class="event-choices">${ev.choices.map((ch, i) =>
            `<button class="btn btn-choice" data-act="event-choice" data-i="${i}">${esc(ch.label)}</button>`).join("")}</div>`}
    </div>
  </div>`;
}

function endScreen(won) {
  return `<div class="screen">${scenerySvg("title")}${topBar()}
    <div class="center-panel panel end-panel">
      <div class="end-icon">${won ? "🌌" : "🌑"}</div>
      <h2>${won ? "Aurora Terminus — you made it!" : "The train stops in the dark…"}</h2>
      <p class="muted">${won
        ? "The Warden bows, punches your ticket one last time, and the sky catches fire with green and violet light. Every passenger — even the ones without tickets — applauds."
        : "Somewhere past the last signal, the conductor's lantern goes out. But the midnight line always runs again tomorrow."}</p>
      <div class="end-stats">
        <div><b>${G.visited.length}</b><span>stations</span></div>
        <div><b>${G.stats.fights}</b><span>fights</span></div>
        <div><b>${G.stats.cardsPlayed}</b><span>cards played</span></div>
        <div><b>${G.stats.damageDealt}</b><span>damage dealt</span></div>
        <div><b>${G.deck.length}</b><span>cards in deck</span></div>
        <div><b>${G.relics.length}</b><span>relics</span></div>
      </div>
      <button class="btn btn-big" data-act="new-run">▶ Ride again — new run</button>
    </div>
  </div>`;
}

function deckOverlay() {
  const sorted = G.deck.slice().sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="overlay" data-act="close-overlay"><div class="panel overlay-panel" >
    <h2>🂡 Your deck — ${G.deck.length} cards</h2>
    <p class="muted">Draw 5 each turn · Steam refills to ${G.combat ? G.combat.maxSteam : 3} · discard reshuffles into the draw pile.</p>
    <div class="deck-grid">${sorted.map((c) => cardHtml(c, { small: true })).join("")}</div>
    <button class="btn" data-act="close-overlay">Close (Esc)</button>
  </div></div>`;
}

function helpOverlay() {
  return `<div class="overlay" data-act="close-overlay"><div class="panel overlay-panel help">
    <h2>How to conduct</h2>
    <ul>
      <li><b>Goal:</b> ride the branching rail map to the Aurora Terminus (♛) and defeat the Aurora Warden. HP carries between fights — the run ends when it hits 0.</li>
      <li><b>Combat:</b> each turn you draw 5 cards and refill <b>Steam</b> (the blue orb). Click a card to play it; cards that need a target ask you to click a foe. <b>Block</b> absorbs damage and expires at your next turn.</li>
      <li><b>Intents:</b> the badge above each foe shows exactly what it will do — ⚔ attack, 🛡 block, ⬆ buff, hex. Plan around it.</li>
      <li><b>Statuses:</b> <b>Soot</b> burns at the foe's turn start · <b>Exposed</b> = +50% damage taken · <b>Shaken</b> = −25% damage dealt · <b>Might</b> = +damage on attacks.</li>
      <li><b>Deckbuilding:</b> win fights to draft 1 of 3 cards, buy at shops (◉), upgrade at rest berths (☾), and claim relics from elites (★). Skipping cards keeps the deck lean and consistent.</li>
      <li><b>Keys:</b> 1–9 play a card · E / Space end turn · D deck · Esc close.</li>
    </ul>
    <button class="btn" data-act="close-overlay">Close (Esc)</button>
  </div></div>`;
}

function render() {
  const stage = document.getElementById("stage");
  if (!G) { stage.innerHTML = titleScreen(); return; }
  let html = "";
  switch (G.screen) {
    case "title": html = titleScreen(); break;
    case "combat": html = combatScreen(); break;
    case "map": html = mapScreen(); break;
    case "reward": html = rewardScreen(); break;
    case "shop": html = shopScreen(); break;
    case "rest": html = restScreen(); break;
    case "event": html = eventScreen(); break;
    case "victory": html = endScreen(true); break;
    case "defeat": html = endScreen(false); break;
    default: html = mapScreen();
  }
  if (G.overlay === "deck") html += deckOverlay();
  if (G.overlay === "help") html += helpOverlay();
  stage.innerHTML = html;
}
