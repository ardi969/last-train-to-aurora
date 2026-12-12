// Run state and combat rules: draw, discard, exhaust, Steam, Block,
// statuses (Soot / Exposed / Shaken / Might), intents, rewards and nodes.
"use strict";

let G = null;
let uidCounter = 1;
const mkCard = (id, up = false) => ({ id, up, uid: uidCounter++ });

function newRun(seed) {
  const rng = makeRng(seed);
  G = {
    seed, rng, screen: "map", overlay: null, busy: false,
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => mkCard(id)),
    relics: [], tonics: ["heal"],
    map: generateMap(rng), at: null, visited: [],
    combat: null, reward: null, shop: null, event: null, restMode: null,
    log: ["The last train leaves at midnight. Punch every ticket."],
    floaters: [], stats: { fights: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
    message: "",
  };
  return G;
}

function reachableNodes() {
  if (!G.at) return G.map[0];
  const here = findNode(G.map, G.at);
  return here.links.map((id) => findNode(G.map, id)).filter(Boolean);
}

function logLine(text) {
  G.log.unshift(text);
  G.log = G.log.slice(0, 6);
}

function addFloater(target, text, cls) {
  G.floaters.push({ target, text, cls, id: uidCounter++ });
  const mine = G.floaters[G.floaters.length - 1];
  setTimeout(() => { G.floaters = G.floaters.filter((f) => f !== mine); if (typeof render === "function") render(); }, 1150);
}

// ---------- combat setup ----------
function startCombat(nodeType) {
  const table = ENCOUNTERS[nodeType] || ENCOUNTERS.battle;
  const group = pick(G.rng, table);
  const floorBonus = G.visited.length;
  const foes = group.map((id, i) => {
    const def = FOES[id];
    const hp = def.hp + (def.boss ? 0 : floorBonus * 2);
    return {
      id, def, hp, maxHp: hp, block: 0, soot: 0, exposed: 0, shaken: 0,
      might: 0, moveIdx: randInt(G.rng, 0, def.moves.length - 1), slot: i,
    };
  });
  G.combat = {
    foes, nodeType, turn: 1, steam: 3, maxSteam: 3, block: 0,
    hand: [], drawPile: shuffle(G.rng, G.deck.map((c) => ({ ...c }))),
    discard: [], exhaustPile: [], selected: null,
    might: 0, shaken: 0, exposed: 0, powers: { draw: 0, thorns: 0 },
    over: false,
  };
  if (G.relics.includes("brassKey")) G.combat.block += 6;
  if (G.relics.includes("coalHeart")) G.combat.steam += 1;
  drawCards(5 + (G.relics.includes("luckyTicket") ? 1 : 0));
  G.screen = "combat";
  G.stats.fights++;
  logLine(nodeType === "boss" ? "The Aurora Warden rises. “Tickets, please.”"
    : nodeType === "elite" ? "An elite passenger blocks the aisle!"
    : "Something boarded without a ticket!");
  Sound.whistle();
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(G.rng, c.discard);
      c.discard = [];
      logLine("Discard shuffled back into the deck.");
    }
    c.hand.push(c.drawPile.pop());
  }
}

const aliveFoes = () => G.combat.foes.filter((f) => f.hp > 0);

function foeDamagePreview(base) {
  let dmg = base + G.combat.might + (G.relics.includes("auroraPrism") ? 1 : 0);
  if (G.combat.shaken > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

function hitFoe(foe, base, pierce = false) {
  if (!foe || foe.hp <= 0) return;
  let dmg = foeDamagePreview(base);
  if (foe.exposed > 0) dmg = Math.floor(dmg * 1.5);
  let dealt = dmg;
  if (!pierce && foe.block > 0) {
    const absorbed = Math.min(foe.block, dmg);
    foe.block -= absorbed; dealt = dmg - absorbed;
    if (absorbed) addFloater(foe.slot, `🛡 ${absorbed}`, "block");
  }
  foe.hp = Math.max(0, foe.hp - dealt);
  G.stats.damageDealt += dealt;
  addFloater(foe.slot, dealt > 0 ? `-${dealt}` : "Blocked", dealt > 0 ? "dmg" : "block");
  if (foe.hp <= 0) logLine(`${foe.def.name} dissolves into steam and old tickets.`);
  Sound.hit();
}

function hurtPlayer(raw) {
  const c = G.combat;
  let dmg = raw;
  if (c.exposed > 0) dmg = Math.floor(dmg * 1.5);
  let dealt = dmg;
  if (c.block > 0) {
    const absorbed = Math.min(c.block, dmg);
    c.block -= absorbed; dealt = dmg - absorbed;
    if (absorbed) addFloater("player", `🛡 ${absorbed}`, "block");
  }
  G.hp = Math.max(0, G.hp - dealt);
  if (dealt > 0) { addFloater("player", `-${dealt}`, "hurt"); Sound.hurt(); }
  return dealt;
}

function cardNeedsTarget(def) {
  return !def.aoe && (cardVal(def, "dmg", false) > 0 || cardVal(def, "soot", false) > 0 ||
    cardVal(def, "exposed", false) > 0 || cardVal(def, "shaken", false) > 0);
}

function clickCard(uid) {
  const c = G.combat;
  if (!c || G.busy || c.over) return;
  const card = c.hand.find((h) => h.uid === uid);
  if (!card) return;
  const def = CARDS[card.id];
  if (def.cost > c.steam) { G.message = "Not enough Steam!"; render(); return; }
  if (cardNeedsTarget(def) && aliveFoes().length > 1) {
    c.selected = c.selected === uid ? null : uid;
    render(); return;
  }
  playCard(card, aliveFoes()[0] || null);
}

function playCard(card, target) {
  const c = G.combat;
  const def = CARDS[card.id];
  const up = card.up;
  c.steam -= def.cost;
  c.hand = c.hand.filter((h) => h.uid !== card.uid);
  c.selected = null;
  G.stats.cardsPlayed++;
  Sound.card();
  const targets = def.aoe ? aliveFoes() : (target ? [target] : []);
  const dmg = cardVal(def, "dmg", up);
  if (dmg) for (let h = 0; h < (def.hits || 1); h++) targets.forEach((f) => hitFoe(f, dmg, def.pierce));
  if (cardVal(def, "soot", up)) targets.forEach((f) => { f.soot += cardVal(def, "soot", up); addFloater(f.slot, `Soot ${f.soot}`, "soot"); });
  if (cardVal(def, "exposed", up)) targets.forEach((f) => { f.exposed += cardVal(def, "exposed", up); addFloater(f.slot, "Exposed", "hex"); });
  if (cardVal(def, "shaken", up)) targets.forEach((f) => { f.shaken += cardVal(def, "shaken", up); addFloater(f.slot, "Shaken", "hex"); });
  if (cardVal(def, "block", up)) { c.block += cardVal(def, "block", up); addFloater("player", `🛡 +${cardVal(def, "block", up)}`, "block"); Sound.block(); }
  if (cardVal(def, "steam", up)) c.steam += cardVal(def, "steam", up);
  if (cardVal(def, "heal", up)) { G.hp = Math.min(G.maxHp, G.hp + cardVal(def, "heal", up)); addFloater("player", `+${cardVal(def, "heal", up)} HP`, "heal"); }
  if (cardVal(def, "gold", up)) { G.gold += cardVal(def, "gold", up); G.stats.goldEarned += cardVal(def, "gold", up); Sound.coin(); }
  if (def.power === "draw") c.powers.draw += cardVal(def, "powerAmt", up);
  if (def.power === "thorns") c.powers.thorns += cardVal(def, "powerAmt", up);
  if (def.power === "might") c.might += cardVal(def, "powerAmt", up);
  if (def.selfShaken) c.shaken += def.selfShaken;
  if (cardVal(def, "draw", up)) drawCards(cardVal(def, "draw", up));
  (def.exhaust ? c.exhaustPile : c.discard).push(card);
  logLine(`Played ${def.name}${up ? "+" : ""}.`);
  G.message = "";
  render();
  checkCombatEnd();
}

function endTurn() {
  const c = G.combat;
  if (!c || G.busy || c.over) return;
  G.busy = true;
  c.selected = null;
  c.discard.push(...c.hand);
  c.hand = [];
  render();
  const queue = aliveFoes();
  let delay = 420;
  queue.forEach((foe) => {
    setTimeout(() => { foeAct(foe); render(); }, delay);
    delay += 620;
  });
  setTimeout(() => {
    G.busy = false;
    if (G.hp <= 0) { finishRun(false); return; }
    if (!aliveFoes().length) { checkCombatEnd(); return; }
    c.turn++;
    c.block = 0;
    c.steam = c.maxSteam;
    if (c.shaken > 0) c.shaken--;
    if (c.exposed > 0) c.exposed--;
    drawCards(5 + c.powers.draw);
    logLine(`— Turn ${c.turn}. The train rattles on. —`);
    Sound.turn();
    render();
  }, delay + 150);
}

function foeAct(foe) {
  const c = G.combat;
  if (foe.hp <= 0 || G.hp <= 0) return;
  if (foe.soot > 0) {
    foe.hp = Math.max(0, foe.hp - foe.soot);
    addFloater(foe.slot, `Soot -${foe.soot}`, "soot");
    logLine(`${foe.def.name} chokes on soot (-${foe.soot}).`);
    foe.soot = Math.max(0, foe.soot - 1);
    if (foe.hp <= 0) { logLine(`${foe.def.name} dissolves into steam.`); return; }
  }
  const move = foe.def.moves[foe.moveIdx % foe.def.moves.length];
  foe.moveIdx++;
  foe.block = 0;
  if (move.kind === "attack") {
    for (let h = 0; h < (move.hits || 1); h++) {
      let dmg = move.dmg + foe.might;
      if (foe.shaken > 0) dmg = Math.floor(dmg * 0.75);
      hurtPlayer(dmg);
      if (c.powers.thorns > 0 && foe.hp > 0) {
        foe.hp = Math.max(0, foe.hp - c.powers.thorns);
        addFloater(foe.slot, `Thorns -${c.powers.thorns}`, "dmg");
      }
    }
    logLine(`${foe.def.name} attacks!`);
  } else if (move.kind === "block") {
    foe.block += move.amt;
    addFloater(foe.slot, `🛡 +${move.amt}`, "block");
    logLine(`${foe.def.name} braces behind a luggage rack.`);
  } else if (move.kind === "buff") {
    foe.might += move.might;
    addFloater(foe.slot, `Might +${move.might}`, "hex");
    logLine(`${foe.def.name} grows bolder (+${move.might} Might).`);
  } else if (move.kind === "hex") {
    if (move.status === "shaken") c.shaken += move.amt; else c.exposed += move.amt;
    addFloater("player", move.status === "shaken" ? "Shaken!" : "Exposed!", "hex");
    logLine(`${foe.def.name} hexes you: ${move.status}.`);
  }
  if (foe.exposed > 0) foe.exposed--;
  if (foe.shaken > 0) foe.shaken--;
}

function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over || aliveFoes().length) return;
  c.over = true;
  const isBoss = c.nodeType === "boss";
  const gold = isBoss ? 0 : randInt(G.rng, 18, 32) + (c.nodeType === "elite" ? 25 : 0);
  G.gold += gold; G.stats.goldEarned += gold;
  if (G.relics.includes("snowGlobe")) G.hp = Math.min(G.maxHp, G.hp + 4);
  Sound.chime(); Sound.coin();
  setTimeout(() => {
    if (isBoss) { finishRun(true); return; }
    const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== "starter");
    const choices = [];
    while (choices.length < 3) {
      const id = pick(G.rng, pool);
      if (!choices.includes(id)) choices.push(id);
    }
    let relic = null;
    if (c.nodeType === "elite") {
      const unowned = Object.keys(RELICS).filter((r) => !G.relics.includes(r));
      if (unowned.length) { relic = pick(G.rng, unowned); G.relics.push(relic); applyRelic(relic); }
    }
    G.reward = { gold, choices, relic };
    G.screen = "reward";
    render();
  }, 650);
}

function applyRelic(id) {
  if (id === "conductorCap") { G.maxHp += 10; G.hp = Math.min(G.maxHp, G.hp + 10); }
}

function finishRun(won) {
  G.screen = won ? "victory" : "defeat";
  G.busy = false;
  try {
    const best = JSON.parse(localStorage.getItem("aurora-best") || "null");
    const score = G.visited.length * 100 + G.stats.damageDealt + (won ? 1000 : 0);
    if (!best || score > best.score) localStorage.setItem("aurora-best", JSON.stringify({ score, won, stations: G.visited.length }));
    G.best = JSON.parse(localStorage.getItem("aurora-best") || "null");
  } catch { G.best = null; }
  if (won) Sound.chime(); else Sound.doom();
  render();
}

// ---------- map nodes ----------
function enterNode(node) {
  G.at = node.id;
  node.done = true;
  G.visited.push(node.id);
  G.message = "";
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") { startCombat(node.type); render(); return; }
  if (node.type === "shop") { openShop(); }
  else if (node.type === "rest") { G.screen = "rest"; G.restMode = null; }
  else if (node.type === "event") { openEvent(); }
  render();
}

function openShop() {
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== "starter");
  const cards = [];
  while (cards.length < 3) {
    const id = pick(G.rng, pool);
    if (!cards.some((c) => c.id === id)) {
      const rarity = CARDS[id].rarity;
      cards.push({ id, price: rarity === "rare" ? 150 : rarity === "uncommon" ? 95 : 55, sold: false });
    }
  }
  const unowned = Object.keys(RELICS).filter((r) => !G.relics.includes(r));
  G.shop = {
    cards,
    relic: unowned.length ? { id: pick(G.rng, unowned), price: 160, sold: false } : null,
    tonic: { price: 45, sold: false },
    heal: { price: 40, sold: false },
  };
  G.screen = "shop";
}

function openEvent() {
  const events = [
    { title: "The Lost Luggage Car", text: "A suitcase hums a lullaby. Inside: something warm, and something that whispers your name.",
      choices: [
        { label: "Take the warm thing (+1 relic)", act: () => { const u = Object.keys(RELICS).filter((r) => !G.relics.includes(r)); if (u.length) { const r = pick(G.rng, u); G.relics.push(r); applyRelic(r); return `You found the ${RELICS[r].name}.`; } G.gold += 60; return "Only gold inside. +60 gold."; } },
        { label: "Listen to the whisper (lose 6 HP, gain a rare card)", act: () => { G.hp = Math.max(1, G.hp - 6); const rares = Object.keys(CARDS).filter((id) => CARDS[id].rarity === "rare"); const id = pick(G.rng, rares); G.deck.push(mkCard(id)); return `It taught you ${CARDS[id].name}.`; } },
        { label: "Walk away", act: () => "Some luggage stays lost." },
      ] },
    { title: "A Child Made of Starlight", text: "“Trade you,” she says, holding out a ticket punched with tomorrow's date.",
      choices: [
        { label: "Trade 40 gold for the ticket (upgrade a random card)", act: () => { if (G.gold < 40) return "You cannot afford it."; G.gold -= 40; const c = pick(G.rng, G.deck.filter((d) => !d.up)); if (c) { c.up = true; return `${CARDS[c.id].name} glows, upgraded.`; } return "Nothing to upgrade."; } },
        { label: "Give her your cocoa (heal 14 HP)", act: () => { G.hp = Math.min(G.maxHp, G.hp + 14); return "She giggles like wind chimes. +14 HP."; } },
        { label: "Punch her ticket and move on (+30 gold)", act: () => { G.gold += 30; return "+30 gold. She waves from the window, outside the train."; } },
      ] },
    { title: "The Frozen Signal Box", text: "Every lever is iced over, except one that steams gently in the cold.",
      choices: [
        { label: "Pull the steaming lever (gain a tonic + 25 gold)", act: () => { G.tonics.push(pick(G.rng, ["heal", "steam"])); G.gold += 25; return "A compartment pops open: tonic and coins."; } },
        { label: "Chip the ice (lose 5 HP, remove a starter card)", act: () => { G.hp = Math.max(1, G.hp - 5); const i = G.deck.findIndex((d) => CARDS[d.id].rarity === "starter"); if (i >= 0) { const [gone] = G.deck.splice(i, 1); return `${CARDS[gone.id].name} left behind in the snow.`; } return "Nothing to leave."; } },
        { label: "Leave it frozen", act: () => "The signal stays red. You walk on." },
      ] },
  ];
  G.event = pick(G.rng, events);
  G.eventResult = "";
  G.screen = "event";
}

function useTonic(index) {
  const kind = G.tonics[index];
  if (!kind || G.screen !== "combat" || G.busy) return;
  G.tonics.splice(index, 1);
  if (kind === "heal") { G.hp = Math.min(G.maxHp, G.hp + 12); addFloater("player", "+12 HP", "heal"); }
  else { G.combat.steam += 2; addFloater("player", "+2 Steam", "heal"); }
  Sound.chime();
  render();
}
