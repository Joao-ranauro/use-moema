/**
 * Teste visual do CTA do Hero (laranja) + botões pretos sólidos.
 * Uso: npm run dev (em outro terminal) e depois `node tests/check-hero-cta.mjs`
 * Saída: tests/output/*.png
 */
import { chromium, devices } from "playwright";
import { mkdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const out = resolve(__dirname, "output");
mkdirSync(out, { recursive: true });

const URL = "http://localhost:3100";
const browser = await chromium.launch();

/* ---------- Desktop 1440x900 ---------- */
const ctxD = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const d = await ctxD.newPage();
await d.goto(URL, { waitUntil: "domcontentloaded" });
await d.waitForTimeout(2500);
await d.screenshot({ path: `${out}/hero-desktop.png` });

const boxD = await d.locator("button.cta-interesse.group").boundingBox();
console.log("desktop  botão:", JSON.stringify(boxD));
console.log("desktop  selo visível:", await d.locator(".pill-escassez").isVisible());

await d.locator("button.cta-interesse.group").click();
await d.waitForTimeout(900);
await d.screenshot({ path: `${out}/modal-aberto.png` });
console.log("modal abriu:", (await d.locator("form").count()) > 0);
await d.keyboard.press("Escape");
await d.waitForTimeout(600);

await d.evaluate(() => document.querySelector("#localizacao")?.scrollIntoView());
await d.waitForTimeout(1800);
await d.screenshot({ path: `${out}/location.png` });

await d.evaluate(() => document.querySelector("#amenidades")?.scrollIntoView());
await d.waitForTimeout(2200);
await d.screenshot({ path: `${out}/amenities.png` });

/* ---------- Mobile 390x844 ---------- */
const ctxM = await browser.newContext({ ...devices["iPhone 13"] });
const m = await ctxM.newPage();
await m.goto(URL, { waitUntil: "domcontentloaded" });
await m.waitForTimeout(2500);
await m.screenshot({ path: `${out}/hero-mobile.png` });

const boxM = await m.locator("button.cta-interesse.group").boundingBox();
console.log("mobile   botão:", JSON.stringify(boxM));
console.log("mobile   altura >= 44px:", (boxM?.height ?? 0) >= 44);
console.log(
  "mobile   overflow horizontal:",
  await m.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
);
console.log(
  "mobile   CTA acima da dobra:",
  (boxM?.y ?? 9999) + (boxM?.height ?? 0) <= 844
);

/* ---------- Mobile sobre o poster (vídeo bloqueado) ---------- */
const ctxP = await browser.newContext({ ...devices["iPhone 13"] });
await ctxP.route("**/*.webm", (r) => r.abort());
const p = await ctxP.newPage();
await p.goto(URL, { waitUntil: "domcontentloaded" });
await p.waitForTimeout(3000);
await p.screenshot({ path: `${out}/hero-mobile-poster.png` });

await browser.close();
console.log("\nScreenshots em tests/output/");
