// Boot, input (mouse + keyboard), screen fitting, and the deterministic
// ?shot= scenes used for screenshots — real game states, set up through the
// same rules a player plays by.
"use strict";

function fitStage() {
  const stage = document.getElementById("stage");
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
  stage.style.left = `${(window.innerWidth - 1280 * scale) / 2}px`;
  stage.style.top = `${(window.innerHeight - 720 * scale) / 2}px`;
}
window.addEventListener("resize", fitStage);

function startFreshRun(seed) {
  newRun(seed || Math.floor(Math.random() * 1e9));
  try { G.best = JSON.parse(localStorage.getItem("aurora-best") || "null"); } catch { G.best = null; }
  Sound.unlock(); Sound.whistle();
  render();
}

document.getElementById("stage").addEventListener("click", (event) => {
  const el = event.target.closest("[data-act]");
  if (!el || !G) {
    if (el && el.dataset.act === "new-run") startFreshRun();
    return;
  }
  const act = el.dataset.act;
  Sound.unlock();
  if (act === "new-run") startFreshRun();
  else if (act === "help") { G.overlay = "help"; render(); }
  else if (act === "deck") { G.overlay = "deck"; render(); }
  else if (act === "close-overlay") {
    if (event.target.closest(".overlay-panel") && !event.target.closest("[data-act='close-overlay'].btn, button[data-act='close-overlay']")) return;
    G.overlay = null; render();
  }
  else if (act === "sound") { Sound.toggle(); render(); }
  else if (act === "node") {
    const node = findNode(G.map, el.dataset.id);
    if (node && reachableNodes().some((n) => n.id === node.id)) enterNode(node);
  }
  else if (act === "card") clickCard(Number(el.dataset.uid));
  else if (act === "target") {
    const c = G.combat;
    const card = c.hand.find((h) => h.uid === c.selected);
    const foe = c.foes[Number(el.dataset.slot)];
    if (card && foe) playCard(card, foe);
  }
  else if (act === "end-turn") endTurn();
  else if (act === "tonic") useTonic(Number(el.dataset.i));
  else if (act === "reward-card") {
    G.deck.push(mkCard(el.dataset.id));
    logLine(`${CARDS[el.dataset.id].name} added to your deck (${G.deck.length} cards).`);
    G.reward = null; G.screen = "map"; Sound.card(); render();
  }
  else if (act === "reward-skip") { G.reward = null; G.screen = "map"; render(); }
  else if (act === "buy-card") {
    const offer = G.shop.cards[Number(el.dataset.i)];
    if (offer && !offer.sold && G.gold >= offer.price) {
      G.gold -= offer.price; offer.sold = true;
      G.deck.push(mkCard(offer.id)); Sound.coin(); render();
    }
  }
  else if (act === "buy-relic") {
    const offer = G.shop.relic;
    if (offer && !offer.sold && G.gold >= offer.price) {
      G.gold -= offer.price; offer.sold = true;
      G.relics.push(offer.id); applyRelic(offer.id); Sound.chime(); render();
    }
  }
  else if (act === "buy-tonic") {
    if (!G.shop.tonic.sold && G.gold >= G.shop.tonic.price) {
      G.gold -= G.shop.tonic.price; G.shop.tonic.sold = true;
      G.tonics.push(pick(G.rng, ["heal", "steam"])); Sound.coin(); render();
    }
  }
  else if (act === "buy-heal") {
    if (!G.shop.heal.sold && G.gold >= G.shop.heal.price) {
      G.gold -= G.shop.heal.price; G.shop.heal.sold = true;
      G.hp = Math.min(G.maxHp, G.hp + 16); Sound.chime(); render();
    }
  }
  else if (act === "leave") { G.screen = "map"; render(); }
  else if (act === "rest-heal") {
    G.hp = Math.min(G.maxHp, G.hp + Math.floor(G.maxHp * 0.3));
    Sound.chime(); G.screen = "map"; render();
  }
  else if (act === "rest-upgrade") { G.restMode = "upgrade"; render(); }
  else if (act === "rest-back") { G.restMode = null; render(); }
  else if (act === "upgrade-card") {
    const card = G.deck.find((c) => c.uid === Number(el.dataset.uid));
    if (card) { card.up = true; Sound.chime(); }
    G.restMode = null; G.screen = "map"; render();
  }
  else if (act === "event-choice") {
    const choice = G.event.choices[Number(el.dataset.i)];
    if (choice) { G.eventResult = choice.act(); Sound.chime(); render(); }
  }
});

document.addEventListener("keydown", (event) => {
  if (!G) {
    if (event.key === "Enter" || event.key === " ") startFreshRun();
    return;
  }
  if (event.key === "Escape") { G.overlay = null; if (G.combat) G.combat.selected = null; render(); return; }
  if (G.overlay) return;
  if (event.key.toLowerCase() === "d" && G.screen !== "title") { G.overlay = "deck"; render(); return; }
  if (G.screen === "title" && (event.key === "Enter" || event.key === " ")) { startFreshRun(); return; }
  if (G.screen !== "combat" || G.busy) return;
  if (event.key.toLowerCase() === "e" || event.key === " ") { event.preventDefault(); endTurn(); return; }
  const n = Number(event.key);
  if (n >= 1 && n <= 9 && G.combat.hand[n - 1]) clickCard(G.combat.hand[n - 1].uid);
});

// ---------- deterministic screenshot scenes ----------
function dressRunForShot() {
  G.hp = 54; G.gold = 137;
  G.relics = ["brassKey", "auroraPrism", "luckyTicket"];
  G.tonics = ["heal", "steam"];
  ["lantern", "ashVeil", "coupling", "glare", "rivet", "sootBomb"].forEach((id) => G.deck.push(mkCard(id)));
  G.deck[0].up = true;
  const path = [G.map[0][0], G.map[1][0], G.map[2][0]];
  path.forEach((n) => { n.done = true; });
  G.at = path[2].id; G.visited = path.map((n) => n.id);
}

function setupShot(scene, seed) {
  newRun(seed);
  if (scene === "title") { G.screen = "title"; render(); return; }
  dressRunForShot();
  if (scene === "map") {
    G.screen = "map";
    G.log = ["Choose your route to the Aurora Terminus."];
  } else if (scene === "reward") {
    G.screen = "reward";
    G.reward = { gold: 47, choices: ["auroraLance", "grandTable", "cinderArc"], relic: "snowGlobe" };
    if (!G.relics.includes("snowGlobe")) G.relics.push("snowGlobe");
  } else if (scene === "boss") {
    G.hp = 41; G.visited = G.map.slice(0, 8).map((f) => f[0].id);
    G.map.forEach((floor, i) => floor.forEach((n) => { if (i < 8) n.done = true; }));
    startCombat("boss");
    const c = G.combat, warden = c.foes[0];
    warden.hp = 118; warden.soot = 4; warden.exposed = 2; warden.block = 0; warden.moveIdx = 0;
    c.turn = 4; c.block = 12; c.steam = 3; c.might = 2; c.powers.draw = 1;
    c.hand = [mkCard("auroraLance", true), mkCard("ironDoor"), mkCard("flare"), mkCard("coupling"), mkCard("overpressure"), mkCard("brace", true)];
    G.log = ["The Aurora Warden checks every ticket.", "Soot burns. Exposed — strike now!", "Turn 4 · Steam full. Make it count."];
    G.floaters = [{ target: 0, text: "-18", cls: "dmg", id: 9001 }];
  } else { // cover: rich mid-combat
    startCombat("battle");
    const c = G.combat;
    c.foes = [
      { id: "wraith", def: FOES.wraith, hp: 23, maxHp: 38, block: 0, soot: 3, exposed: 1, shaken: 0, might: 0, moveIdx: 2, slot: 0 },
      { id: "moth", def: FOES.moth, hp: 19, maxHp: 30, block: 8, soot: 0, exposed: 0, shaken: 2, might: 0, moveIdx: 0, slot: 1 },
    ];
    c.turn = 3; c.block = 9; c.steam = 2; c.might = 1;
    c.hand = [mkCard("lantern"), mkCard("ashVeil"), mkCard("flare"), mkCard("coupling"), mkCard("brace", true), mkCard("stoke")];
    c.drawPile = G.deck.slice(0, 7); c.discard = G.deck.slice(7, 11);
    G.log = ["Lantern Swing lands for 11!", "Ticket Wraith intends ⚔ 10 — you have 9 Block.", "Turn 3 · Soot is burning the Wraith."];
    G.floaters = [{ target: 0, text: "-11", cls: "dmg", id: 9002 }, { target: 1, text: "🛡 8", cls: "block", id: 9003 }];
  }
  render();
}

const params = new URLSearchParams(location.search);
fitStage();
if (params.has("shot")) {
  setupShot(params.get("shot"), Number(params.get("seed") || 7));
} else {
  newRun(Math.floor(Math.random() * 1e9));
  G.screen = "title";
  try { G.best = JSON.parse(localStorage.getItem("aurora-best") || "null"); } catch { G.best = null; }
  render();
}
window.__aurora = { get state() { return G; }, newRun, startCombat, enterNode, clickCard, endTurn };
