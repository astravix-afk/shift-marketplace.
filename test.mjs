import { chromium } from "playwright";
import assert from "node:assert/strict";
import { catalog } from "./registry.ts";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await browser.newPage();
p.on("pageerror", console.error);
async function go(url) {
  await p.goto("http://localhost:4173/" + url);
  await p.waitForSelector("header");
  if (await p.evaluate(() => document.body.scrollWidth > innerWidth))
    console.log("overflow", url);
}
await go("");
await p.waitForTimeout(1350);
await p.screenshot({ path: "/tmp/home.png" });
await p.click('[aria-label="Next"]');
assert.equal(await p.getAttribute(".focus", "href"), "/template/arche");
await go("templates");
assert.equal(await p.locator("article").count(), 24);
await p.fill("input", "Forma");
await p.locator("article button").first().click();
await p.fill("input", "");
await p.selectOption("[aria-label=Collection]", "Free");
await p.selectOption("[aria-label=Category]", "Architecture");
await p.selectOption("[aria-label=Sort]", "Newest");
assert.equal(await p.locator("article").count(), 1);
await go("saved");
assert.equal(await p.locator("article").count(), 1);
for (let width of [1366, 390]) {
  await p.setViewportSize({ width, height: 845 });
  for (let url of [
    "",
    "templates",
    "free",
    "pro",
    "signup",
    "login",
    "admin",
    "account",
    "checkout/forma",
    ...catalog.map((t) => "template/" + t.id),
  ])
    {await go(url);if(!url&&width===390){await p.waitForTimeout(1100);await p.screenshot({path:"/tmp/mobile.png"})}}
  for (let t of catalog.filter((t) => t.url)) {
    await go("preview/" + t.id);
    for (let size of ["Mobile", "Tablet", "Desktop"])
      await p.click("[aria-label=" + size + "]");
    await p
      .frameLocator("iframe")
      .locator("button")
      .first()
      .click({ timeout: 3000 });
  }
}
await browser.close();
