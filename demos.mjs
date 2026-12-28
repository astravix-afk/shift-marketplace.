import { catalog } from "./registry.ts";
import { editions } from "./motion/editions.mjs";
import { build } from "esbuild";
import fs from "node:fs";
const css = fs.readFileSync("motion/stage.css", "utf8");
const script =
  fs.readFileSync("motion/print.js", "utf8") +
  "\n" +
  fs.readFileSync("motion/play.js", "utf8");
const engine = (
  await build({
    entryPoints: ["motion/scene.js"],
    write: false,
    bundle: true,
    globalName: "Product",
    minify: true,
    format: "iife",
  })
).outputFiles[0].text;
const license = fs.readFileSync("node_modules/three/LICENSE", "utf8");
const serif = "veil summit bottle plate pool book dropper recipe".split(" ");
const effects = {
  veil: "curtain",
  fold: "card",
  portal: "lift",
  track: "wipe",
  summit: "cross",
  contact: "card",
  plate: "iris",
  book: "lift",
  gig: "wipe",
  layers: "curtain",
  pool: "iris",
  strip: "wipe",
  studio: "card",
  recipe: "iris",
};
const art = (a) =>
  "data:image/webp;base64," +
  fs.readFileSync("public/" + a + ".webp").toString("base64");
for (const t of catalog) {
  const data = editions[t.id];
  if (!data) continue;
  const [kind, images, bg, ink, label, tag, first, second, ...notes] = data;
  const is3d = t.spatial;
  const photos = images.split(" ");
  const text = (s) => {
    const [h, p] = s.split("|");
    return "<h2>" + h + "</h2><p>" + p + "</p>";
  };
  const extra =
    kind === "chip"
      ? '<label>Workload<input aria-label="GPU hours" type="range" min="1" max="500" value="80"></label>'
      : kind === "dropper"
        ? '<input type="text" maxlength="24" placeholder="Recipient name" aria-label="Recipient name">'
        : "";
  const cover = "public/covers/" + t.id + ".webp";
  const still = fs.existsSync(cover)
    ? "data:image/webp;base64," + fs.readFileSync(cover).toString("base64")
    : art(photos[0]);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="icon" href="data:,"><title>${t.name} — ${tag}</title><meta name="description" content="${t.description}">
 <style>:root{--bg:${bg};--ink:${ink};--face:${serif.includes(kind) ? "Georgia, serif" : "Arial, sans-serif"};--size:${Math.min(15, 78 / t.name.length)}vw}${css}</style></head>
 <body class="${kind}" data-step="0">
 <header><b>${t.name}®</b><span>${label}</span><button class="skip"><span>${t.feature} →</span><i>Back to start ↑</i></button></header>
 <main><section class="${is3d ? "object" : "photo"}">
 <div class="visual" data-fx="${effects[kind] || ""}">
 ${is3d ? '<img alt="" class="backup" src="' + still + '"><canvas tabindex="0" aria-label="Rotate ' + t.name + ' model by dragging or with left and right arrows"></canvas>' : photos.map((a) => '<img alt="" class="frame" src="' + art(a) + '">').join("") + '<img alt="" class="choice" src="' + art(photos[0]) + '">'}
 </div>
 <article><div><h1>${[...t.name].map((c) => "<span>" + c + "</span>").join("")}</h1><p>${tag}</p></div></article>
 <article><div><small>01　 /　 ${label}</small>${text(first)}</div></article>
 <article><div><small>02　 /　 ${label}</small>${text(second)}</div></article>
 <article><div><small>${t.feature}</small>
 <div class="options">${notes.map((s, i) => '<button aria-pressed="' + (i === 0) + '">' + s.split("|")[0] + "</button>").join("")}</div>
 <div aria-live="polite">${notes.map((s, i) => '<div class="note" ' + (i ? "hidden" : "") + ">" + text(s) + "</div>").join("")}</div>
 ${extra}<output></output></div></article>
 </section></main>
 <footer><button class="next"><span>Scroll to explore ↓</span><i>Back to top ↑</i></button><progress aria-label="Story progress" max="1" value="0"></progress><div><strong id="count">01</strong>　/　04</div></footer>
 ${is3d ? "<script>/*" + license + "*/\n" + engine.replaceAll("</script", "<\\/script") + "</script>" : ""}
 <script>${script}\nplay(${is3d ? "Product.studio" : "null"})</script></body></html>`;
  fs.writeFileSync("public/demo/" + t.id + ".html", html);
}
