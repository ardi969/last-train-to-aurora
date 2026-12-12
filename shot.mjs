// Screenshot + smoke test for Last Train to Aurora.
// Serves game/ locally, drives headless Chromium through the deterministic
// ?shot= scenes, and verifies: no console errors, no external requests,
// and a real run is playable (map -> combat -> play card -> end turn).
import { spawn } from "node:child_process";
import { readdirSync, existsSync, statSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const PORT = 8124;
const CHROME = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";

async function loadPlaywright() {
  try {
    return await import("playwright-core");
  } catch { /* fall through to the npx cache */ }
  const cache = join(homedir(), ".npm", "_npx");
  for (const entry of readdirSync(cache)) {
    const candidate = join(cache, entry, "node_modules", "playwright-core", "index.mjs");
    if (existsSync(candidate)) return import(pathToFileURL(candidate).href);
  }
  throw new Error("playwright-core not found (npm i -D playwright-core)");
}

mkdirSync(join(here, "screenshots"), { recursive: true });
const server = spawn("node", ["serve.ts", "--port", String(PORT)], { cwd: here, stdio: "pipe" });
await new Promise((resolve) => server.stdout.once("data", resolve));

const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

const problems = [];
page.on("console", (msg) => {
  if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
});
page.on("pageerror", (err) => problems.push(`pageerror: ${err.message}`));
page.on("request", (req) => {
  if (!req.url().startsWith(`http://localhost:${PORT}`) && !req.url().startsWith("data:")) {
    problems.push(`external request: ${req.url()}`);
  }
});

const scenes = [
  ["cover", "01-cover.jpg", 7],
  ["map", "02-rail-map.jpg", 7],
  ["reward", "03-card-reward.jpg", 7],
  ["boss", "04-aurora-warden.jpg", 7],
];
for (const [scene, file, seed] of scenes) {
  await page.goto(`http://localhost:${PORT}/?shot=${scene}&seed=${seed}`, { waitUntil: "load" });
  await page.waitForTimeout(650);
  const out = join(here, "screenshots", file);
  await page.screenshot({ path: out, type: "jpeg", quality: 88 });
  console.log(`${file}: ${statSync(out).size} bytes`);
}

// Playable check: title -> new run -> travel -> combat -> play a card -> end turn.
await page.goto(`http://localhost:${PORT}/`, { waitUntil: "load" });
await page.waitForTimeout(400);
await page.click("[data-act='new-run']");
await page.waitForTimeout(300);
const atMap = await page.evaluate(() => window.__aurora.state.screen);
await page.click(".map-node.reachable", { force: true });
await page.waitForTimeout(500);
const inCombat = await page.evaluate(() => ({
  screen: window.__aurora.state.screen,
  hand: window.__aurora.state.combat ? window.__aurora.state.combat.hand.length : 0,
  foes: window.__aurora.state.combat ? window.__aurora.state.combat.foes.length : 0,
}));
// Play the first affordable card (click through any target prompt).
await page.evaluate(() => {
  const s = window.__aurora.state;
  const card = s.combat.hand.find((h) => h.id === "shovel") || s.combat.hand[0];
  window.__aurora.clickCard(card.uid);
});
await page.waitForTimeout(300);
const afterCard = await page.evaluate(() => ({
  hand: window.__aurora.state.combat.hand.length,
  steam: window.__aurora.state.combat.steam,
  played: window.__aurora.state.stats.cardsPlayed,
}));
await page.keyboard.press("e");
await page.waitForTimeout(2600);
const afterTurn = await page.evaluate(() => ({
  screen: window.__aurora.state.screen,
  turn: window.__aurora.state.combat ? window.__aurora.state.combat.turn : null,
  hp: window.__aurora.state.hp,
  hand: window.__aurora.state.combat ? window.__aurora.state.combat.hand.length : 0,
}));
console.log("playtest map:", atMap, "combat:", JSON.stringify(inCombat),
  "afterCard:", JSON.stringify(afterCard), "afterTurn:", JSON.stringify(afterTurn));
if (atMap !== "map" || inCombat.screen !== "combat" || inCombat.hand < 5 || inCombat.foes < 1) {
  problems.push("playtest: did not reach combat with a full hand");
}
if (afterCard.played < 1) problems.push("playtest: card did not play");
if (afterTurn.screen === "combat" && (afterTurn.turn !== 2 || afterTurn.hand < 5)) {
  problems.push("playtest: turn did not advance and redraw");
}

await browser.close();
server.kill();
if (problems.length) {
  console.error("PROBLEMS:\n" + problems.join("\n"));
  process.exit(1);
}
console.log("OK: 0 console errors, 0 external requests, game playable");
