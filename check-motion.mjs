import { chromium } from "playwright";
import { catalog } from "./registry.ts";
import sharp from "sharp";
import fs from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({
  viewport: { width: 1080, height: 600 },
  deviceScaleFactor: process.env.SCALE ? Number(process.env.SCALE) : 1,
});
const errors = [];
page.on("pageerror", (e) => {
  console.log("Error", e.message);
  errors.push(e);
});
page.on("console", (m) => {
  if (["warning", "error"].includes(m.type()))
    console.log(m.text().slice(0, 128));
});
fs.mkdirSync("public/covers", { recursive: true });
const mobile = process.argv.includes("mobile");
if (mobile)
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...a) {
      return t === "webgl2" ? null : get.call(this, t, ...a);
    };
  });
if (mobile) await page.setViewportSize({ width: 390, height: 844 });
for (const t of [...catalog].sort(
  (a, b) => +(b.id === "hush") - +(a.id === "hush"),
)) {
  if (process.env.ONLY && !process.env.ONLY.split(",").includes(t.id)) continue;
  await page.goto("http://127.0.0.1:5295" + t.url);
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState === "finished"),
  );
  if (!mobile)
    await sharp(await page.screenshot())
      .webp({ quality: 87 })
      .toFile("public/covers/" + t.id + ".webp");
  const kind = await page.locator("body").getAttribute("class");
  if (
    !mobile &&
    (await page.locator(".object").count()) &&
    !(await page.locator(".ready").count())
  )
    errors.push("No WebGL " + kind);
  for (let i = process.env.QUICK ? 3 : 1; i < 4; i++) {
    await page.evaluate((k) => scrollTo(0, k * innerHeight), i);
    await page.waitForSelector('[data-step="' + i + '"]', { timeout: 90000 });
    if (process.env.SHOTS)
      await page.screenshot({
        path: "/tmp/" + kind + i + (mobile ? "m" : "") + ".jpg",
      });
  }
  await page.locator(".options button").last().click({ timeout: 90000 });
  if (!(await page.locator(".note").last().isVisible()))
    errors.push("Controls " + kind);
  if (
    await page.evaluate(
      () =>
        document.body.scrollWidth > innerWidth ||
        document
          .querySelector("article:last-of-type>div")
          .getBoundingClientRect().bottom >
          innerHeight * 0.92,
    )
  )
    errors.push("overflow " + kind);
  console.log(t.id, errors.length);
}
await browser.close();
if (errors.length) throw new Error(errors.join(" | "));
