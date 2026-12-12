// The conductor's deck: every card is data (cost, type, numbers, art key).
// combat.js resolves the numbers; `up` is the upgraded version from a rest stop.
"use strict";

// fields: dmg/hits (per hit), block, draw, steam, soot, exposed, shaken,
// heal, might, aoe (hits every foe), exhaust, power (permanent this fight),
// selfShaken, gold. Values may be [normal, upgraded].
const CARDS = {
  shovel:      { name: "Coal Shovel", cost: 1, type: "Attack", rarity: "starter", art: "shovel", hue: 28, dmg: [6, 9] },
  brace:       { name: "Brace the Door", cost: 1, type: "Skill", rarity: "starter", art: "shield", hue: 205, block: [5, 8] },
  flare:       { name: "Signal Flare", cost: 0, type: "Skill", rarity: "starter", art: "flare", hue: 45, exposed: [1, 2], draw: [1, 1] },
  stoke:       { name: "Stoke the Boiler", cost: 0, type: "Skill", rarity: "starter", art: "flame", hue: 16, steam: [1, 2], exhaust: true },
  coalToss:    { name: "Coal Toss", cost: 0, type: "Attack", rarity: "common", art: "coal", hue: 260, dmg: [4, 6] },
  lantern:     { name: "Lantern Swing", cost: 1, type: "Attack", rarity: "common", art: "lantern", hue: 42, dmg: [9, 12] },
  rivet:       { name: "Rivet Plate", cost: 1, type: "Skill", rarity: "common", art: "gear", hue: 190, block: [8, 11] },
  whistle:     { name: "Whistle Blast", cost: 1, type: "Skill", rarity: "common", art: "whistle", hue: 170, shaken: [2, 3], aoe: true },
  ticket:      { name: "Ticket Punch", cost: 1, type: "Attack", rarity: "common", art: "ticket", hue: 330, dmg: [7, 10], draw: [1, 1] },
  ashVeil:     { name: "Ash Veil", cost: 1, type: "Skill", rarity: "common", art: "ash", hue: 280, block: [4, 7], soot: [2, 3], aoe: true },
  cinderArc:   { name: "Cinder Arc", cost: 1, type: "Attack", rarity: "common", art: "comet", hue: 24, dmg: [5, 8], aoe: true },
  timetable:   { name: "Spare Timetable", cost: 1, type: "Skill", rarity: "common", art: "map", hue: 130, draw: [2, 3] },
  snack:       { name: "Dining-Car Cocoa", cost: 1, type: "Skill", rarity: "common", art: "heart", hue: 350, heal: [5, 8], exhaust: true },
  express:     { name: "Express Strike", cost: 2, type: "Attack", rarity: "uncommon", art: "train", hue: 200, dmg: [14, 19] },
  coupling:    { name: "Double Coupling", cost: 1, type: "Attack", rarity: "uncommon", art: "bolt", hue: 52, dmg: [4, 5], hits: 3 },
  sootBomb:    { name: "Soot Bomb", cost: 1, type: "Skill", rarity: "uncommon", art: "coal", hue: 275, soot: [5, 7], aoe: true },
  glare:       { name: "Conductor's Glare", cost: 1, type: "Skill", rarity: "uncommon", art: "eye", hue: 310, exposed: [2, 3], aoe: true },
  overpressure:{ name: "Overpressure", cost: 0, type: "Skill", rarity: "uncommon", art: "gauge", hue: 8, steam: [2, 2], draw: [1, 2], exhaust: true },
  ironDoor:    { name: "Iron Carriage Door", cost: 2, type: "Skill", rarity: "uncommon", art: "shield", hue: 215, block: [14, 19] },
  secondWind:  { name: "Second Wind", cost: 1, type: "Skill", rarity: "uncommon", art: "snow", hue: 185, heal: [4, 6], block: [6, 9] },
  pickpocket:  { name: "Lift a Purse", cost: 1, type: "Attack", rarity: "uncommon", art: "key", hue: 46, dmg: [8, 11], gold: [12, 18] },
  auroraLance: { name: "Aurora Lance", cost: 2, type: "Attack", rarity: "rare", art: "star", hue: 150, dmg: [18, 24], pierce: true },
  derail:      { name: "Derail!", cost: 2, type: "Attack", rarity: "rare", art: "comet", hue: 0, dmg: [24, 32], selfShaken: 1 },
  grandTable:  { name: "Grand Timetable", cost: 2, type: "Power", rarity: "rare", art: "map", hue: 145, power: "draw", powerAmt: [1, 1], exhaust: true },
  brassHeart:  { name: "Brass Heart", cost: 1, type: "Power", rarity: "rare", art: "heart", hue: 38, power: "might", powerAmt: [2, 3], exhaust: true },
  meteor:      { name: "Falling Star Timetable", cost: 3, type: "Attack", rarity: "rare", art: "star", hue: 265, dmg: [16, 21], aoe: true },
  moonBell:    { name: "Moon Bell", cost: 1, type: "Power", rarity: "uncommon", art: "bell", hue: 230, power: "thorns", powerAmt: [3, 5], exhaust: true },
};

const STARTER_DECK = ["shovel", "shovel", "shovel", "shovel", "brace", "brace", "brace", "brace", "flare", "stoke"];

function cardVal(def, key, up) {
  const v = def[key];
  if (v === undefined) return 0;
  return Array.isArray(v) ? v[up ? 1 : 0] : v;
}

function cardText(id, up) {
  const d = CARDS[id];
  const parts = [];
  const dmg = cardVal(d, "dmg", up);
  if (dmg) parts.push(`Deal <b>${dmg}</b>${d.hits ? ` × ${d.hits}` : ""} damage${d.aoe ? " to <b>ALL</b> foes" : ""}${d.pierce ? ", ignoring Block" : ""}.`);
  if (cardVal(d, "block", up)) parts.push(`Gain <b>${cardVal(d, "block", up)} Block</b>.`);
  if (cardVal(d, "soot", up)) parts.push(`Apply <b>${cardVal(d, "soot", up)} Soot</b>${d.aoe ? " to ALL foes" : ""}.`);
  if (cardVal(d, "exposed", up)) parts.push(`Apply <b>${cardVal(d, "exposed", up)} Exposed</b>${d.aoe ? " to ALL foes" : ""}.`);
  if (cardVal(d, "shaken", up)) parts.push(`Apply <b>${cardVal(d, "shaken", up)} Shaken</b>${d.aoe ? " to ALL foes" : ""}.`);
  if (cardVal(d, "steam", up)) parts.push(`Gain <b>${cardVal(d, "steam", up)} Steam</b>.`);
  if (cardVal(d, "draw", up)) parts.push(`Draw <b>${cardVal(d, "draw", up)}</b> card${cardVal(d, "draw", up) > 1 ? "s" : ""}.`);
  if (cardVal(d, "heal", up)) parts.push(`Heal <b>${cardVal(d, "heal", up)} HP</b>.`);
  if (cardVal(d, "gold", up)) parts.push(`Gain <b>${cardVal(d, "gold", up)} gold</b>.`);
  if (d.power === "draw") parts.push(`<b>Power:</b> draw <b>+1</b> card each turn.`);
  if (d.power === "might") parts.push(`<b>Power:</b> gain <b>${cardVal(d, "powerAmt", up)} Might</b>.`);
  if (d.power === "thorns") parts.push(`<b>Power:</b> attackers take <b>${cardVal(d, "powerAmt", up)}</b> damage.`);
  if (d.selfShaken) parts.push(`You become <b>Shaken</b>.`);
  if (d.exhaust) parts.push(`<i>Exhaust.</i>`);
  return parts.join(" ");
}

const RELICS = {
  brassKey:   { name: "Brass Master Key", icon: "key", text: "Start each fight with 6 Block." },
  coalHeart:  { name: "Ember Locket", icon: "heart", text: "+1 Steam on your first turn." },
  snowGlobe:  { name: "Snow Globe", icon: "snow", text: "Heal 4 HP after every fight." },
  luckyTicket:{ name: "Lucky Ticket Stub", icon: "ticket", text: "Draw +1 card on your first turn." },
  auroraPrism:{ name: "Aurora Prism", icon: "star", text: "Your attacks deal +1 damage." },
  conductorCap:{ name: "Conductor's Cap", icon: "bell", text: "+10 max HP, heal 10 now." },
};
