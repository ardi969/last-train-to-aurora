// The things that board the night train without a ticket, and what they
// intend to do next — intents are always shown, so every turn is a plan.
"use strict";

// moves: {kind:"attack", dmg, hits} | {kind:"block", amt} |
//        {kind:"buff", might} | {kind:"hex", status, amt} | {kind:"summon"}
const FOES = {
  wraith:  { name: "Ticket Wraith", hp: 34, art: "wraith", hue: 265, scale: 1,
             moves: [{ kind: "attack", dmg: 7 }, { kind: "hex", status: "shaken", amt: 1 }, { kind: "attack", dmg: 10 }] },
  moth:    { name: "Lantern Moth", hp: 26, art: "moth", hue: 42, scale: 0.9,
             moves: [{ kind: "attack", dmg: 5, hits: 2 }, { kind: "block", amt: 8 }, { kind: "attack", dmg: 8 }] },
  hound:   { name: "Soot Hound", hp: 40, art: "hound", hue: 20, scale: 1,
             moves: [{ kind: "attack", dmg: 9 }, { kind: "attack", dmg: 6, hits: 2 }, { kind: "buff", might: 2 }] },
  porter:  { name: "Hollow Porter", hp: 52, art: "porter", hue: 190, scale: 1.05,
             moves: [{ kind: "block", amt: 12 }, { kind: "attack", dmg: 12 }, { kind: "hex", status: "exposed", amt: 1 }] },
  chef:    { name: "Midnight Chef", hp: 46, art: "chef", hue: 350, scale: 1,
             moves: [{ kind: "attack", dmg: 8 }, { kind: "buff", might: 3 }, { kind: "attack", dmg: 7, hits: 2 }] },
  twin:    { name: "Twin Conductors", hp: 44, art: "twin", hue: 160, scale: 1, elite: true,
             moves: [{ kind: "attack", dmg: 8, hits: 2 }, { kind: "hex", status: "shaken", amt: 2 }, { kind: "attack", dmg: 15 }] },
  golem:   { name: "Boiler Golem", hp: 86, art: "golem", hue: 14, scale: 1.25, elite: true,
             moves: [{ kind: "attack", dmg: 14 }, { kind: "block", amt: 16 }, { kind: "attack", dmg: 9, hits: 2 }, { kind: "buff", might: 2 }] },
  warden:  { name: "The Aurora Warden", hp: 150, art: "warden", hue: 150, scale: 1.45, boss: true,
             moves: [{ kind: "attack", dmg: 13, hits: 2 }, { kind: "hex", status: "exposed", amt: 2 },
                     { kind: "attack", dmg: 22 }, { kind: "block", amt: 20 }, { kind: "buff", might: 3 }] },
};

const ENCOUNTERS = {
  battle: [["wraith"], ["moth", "moth"], ["hound"], ["wraith", "moth"], ["porter"], ["chef"], ["hound", "moth"], ["wraith", "hound"]],
  elite: [["twin"], ["golem"], ["twin", "moth"]],
  boss: [["warden"]],
};

function intentLabel(move, foe) {
  if (!move) return "…";
  const might = foe ? foe.might || 0 : 0;
  switch (move.kind) {
    case "attack": return `⚔ ${move.dmg + might}${move.hits > 1 ? ` ×${move.hits}` : ""}`;
    case "block": return `🛡 ${move.amt}`;
    case "buff": return `⬆ Might +${move.might}`;
    case "hex": return move.status === "shaken" ? "💨 Shaken" : "◎ Exposed";
    default: return "…";
  }
}

function intentTitle(move) {
  if (!move) return "";
  switch (move.kind) {
    case "attack": return `Intends to attack for ${move.dmg}${move.hits > 1 ? `, ${move.hits} times` : ""}`;
    case "block": return `Intends to gain ${move.amt} Block`;
    case "buff": return `Intends to gain ${move.might} Might (attacks hit harder)`;
    case "hex": return move.status === "shaken"
      ? "Intends to Shake you (your attacks deal 25% less)"
      : "Intends to Expose you (you take 50% more damage)";
    default: return "";
  }
}
