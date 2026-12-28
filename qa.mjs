import { chromium } from "playwright";
import assert from "node:assert/strict";
import { catalog } from "./registry.ts";
const base = "http://127.0.0.1:5188/shift-marketplace./";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({
  viewport: { width: 900, height: 600 },
  deviceScaleFactor: 0.7,
  reducedMotion: "reduce",
});
p.setDefaultTimeout(90000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
await p.goto(base + "templates/");
await p.waitForSelector("article");
assert.equal(await p.locator("article").count(), 24);
await p.selectOption("[aria-label=Motion]", "Interactive 3D");
assert.equal(await p.locator("article").count(), 10);
await p.selectOption("[aria-label=Motion]", "Editorial");
assert.equal(await p.locator("article").count(), 14);
for (const t of catalog) {
  for (const u of [
    "template/" + t.id + "/",
    "preview/" + t.id + "/",
    "demo/" + t.id + ".html",
    "covers/" + t.id + ".webp",
  ]) {
    const r = await p.request.get(base + u);
    if (!r.ok()) errors.push(u);
    await r.dispose();
  }
}
await p.goto(base + "preview/phase/");
const f = p.frameLocator("iframe");
await f.locator(".ready canvas").waitFor();
await p.click('[aria-label="Mobile"]');
await f.locator(".next").click();
await f.locator('body[data-step="1"]').waitFor();
await f.locator(".next").click();
await f.locator('body[data-step="2"]').waitFor();
await p.screenshot({ path: "/tmp/open-case.jpg" });
await f.locator(".skip").click();
await f.locator(".options button").last().click();
assert.equal(await f.locator(".note:visible h2").innerText(), "Ember");
await p.goto(base + "demo/signal.html");
await p.click(".skip");
await p.locator(".options button").last().click();
assert.equal(await p.locator(".note:visible h2").innerText(), "EP 10");
console.log("Production checks finished", errors);
await b.close();
assert.deepEqual(errors, []);
