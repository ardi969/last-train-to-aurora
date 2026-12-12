// The rail map: nine stations of branching track that end at the Aurora
// terminus. Pick a route — elites pay relics, shops and rest stops heal
// and upgrade, and every line ends at the Warden.
"use strict";

const NODE_INFO = {
  battle: { icon: "⚔", label: "Battle", blurb: "Something boarded without a ticket." },
  elite:  { icon: "★", label: "Elite", blurb: "A dangerous passenger. Drops a relic." },
  shop:   { icon: "◉", label: "Station Shop", blurb: "Cards, relics and tonics for gold." },
  rest:   { icon: "☾", label: "Rest Berth", blurb: "Heal, or upgrade a card." },
  event:  { icon: "?", label: "Strange Platform", blurb: "The timetable says nothing about this stop." },
  boss:   { icon: "♛", label: "Aurora Terminus", blurb: "The Warden checks every ticket. End of the line." },
};

const STATION_NAMES = [
  "Ember Junction", "Frostbite Halt", "The Quiet Carriages", "Sootfall Crossing",
  "Moonlit Viaduct", "The Dining Dark", "Aurora Approach", "Last Signal",
];

function generateMap(rng) {
  const floors = [];
  const rows = 8; // stations before the terminus
  for (let f = 0; f < rows; f++) {
    const count = f === 0 ? 2 : randInt(rng, 2, 3);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type = "battle";
      const roll = rng();
      if (f === 2 || f === 5) type = roll < 0.45 ? "elite" : roll < 0.7 ? "rest" : "battle";
      else if (f === 3) type = roll < 0.5 ? "shop" : "event";
      else if (f === 6) type = roll < 0.55 ? "rest" : roll < 0.8 ? "shop" : "elite";
      else if (f === 7) type = roll < 0.5 ? "rest" : "battle";
      else if (f > 0) type = roll < 0.62 ? "battle" : roll < 0.8 ? "event" : "shop";
      nodes.push({ id: `f${f}n${i}`, floor: f, lane: i, type, links: [], done: false });
    }
    floors.push(nodes);
  }
  // Link each node to the nearest one or two nodes on the next floor.
  for (let f = 0; f < rows - 1; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    cur.forEach((node, i) => {
      const center = (i / Math.max(1, cur.length - 1 || 1)) * (nxt.length - 1);
      const sorted = nxt.map((n, j) => [Math.abs(j - center), n.id]).sort((a, b) => a[0] - b[0]);
      node.links = [sorted[0][1]];
      if (sorted[1] && rng() < 0.55) node.links.push(sorted[1][1]);
    });
    // Every next-floor node must be reachable from somewhere.
    nxt.forEach((n) => {
      if (!cur.some((c) => c.links.includes(n.id))) {
        pick(rng, cur).links.push(n.id);
      }
    });
  }
  const boss = { id: "boss", floor: rows, lane: 0, type: "boss", links: [], done: false };
  floors[rows - 1].forEach((n) => { n.links = ["boss"]; });
  floors.push([boss]);
  return floors;
}

function findNode(map, id) {
  for (const floor of map) for (const node of floor) if (node.id === id) return node;
  return null;
}
