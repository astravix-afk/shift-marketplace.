import { catalog } from "./registry.ts";
import fs from "node:fs";
const stories = [
  [
    "Autumn / Winter",
    "Silhouette",
    "A high collar cut on the bias frames the face in black wool.",
    "Texture",
    "Brushed cashmere meets the cool sheen of satin.",
    "Movement",
    "An open back pleat releases with every step.",
  ],
  [
    "Independent creative studio",
    "Fusion",
    "Molten glass studies for a new generation of sound systems.",
    "Terrain",
    "A digital atlas for a remote alpine observatory.",
    "Matter",
    "A sculptural furniture identity in acid green.",
  ],
  [
    "Architecture & Interiors",
    "Desert house",
    "An inward courtyard shelters the living rooms from afternoon heat.",
    "West wing",
    "A deep concrete fin cuts a band of shade across the bedroom wall.",
    "Pool terrace",
    "A narrow line of water marks the edge of the garden.",
  ],
  [
    "GT / 01",
    "Road",
    "Adaptive damping and a quiet exhaust for everyday drives.",
    "Sport",
    "Faster shifts and a rear-biased torque curve for open roads.",
    "Track",
    "Firm dampers and maximum aero. For closed circuits only.",
  ],
  [
    "Personal audio",
    "Focus",
    "Active noise cancellation for the spaces between meetings.",
    "Ambient",
    "Let voices and city sounds pass through naturally.",
    "Studio",
    "Neutral tuning puts you right at the mixing desk.",
  ],
  [
    "Alpine field notes",
    "Base camp",
    "05:30 — The valley is still asleep beneath a blanket of fog.",
    "The ridge",
    "08:15 — A thin path follows a seam of exposed granite.",
    "Summit",
    "12:40 — The last clouds lift above the western range.",
  ],
];
fs.mkdirSync("public/demo", { recursive: true });
for (const [i, t] of catalog.slice(0, 6).entries()) {
  const [tag, ...entries] = stories[i];
  const art = (a) =>
    "data:image/webp;base64," +
    fs.readFileSync("public/" + a + ".webp").toString("base64");
  fs.writeFileSync(
    "public" + t.url,
    `<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${t.name} — ${tag}</title>
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:${["#ece8e3", "#111", "#e9e1d3", "#121419", "#efeafa", "#162030"][i]};color:${[1, 3, 5].includes(i) ? "white" : "#171618"};font:17px ${i % 2 ? "Arial" : "Georgia"}}
section{position:relative;overflow:hidden;height:100svh;padding:4vw;color:white;display:flex;flex-direction:column;justify-content:space-between;background:black}
section img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.83;animation:zoom 3s both;translate:var(--x,0) 0;transition:translate .6s}
header,footer{display:flex;justify-content:space-between;position:relative;align-items:center;font:15px Arial}
a,button{font:inherit;color:inherit;background:none;text-decoration:none;border:1px solid;border-radius:40px;padding:12px 18px;cursor:pointer}
h1{position:relative;letter-spacing:-.07em;font-size:21vw;line-height:.9;margin:0 auto;font-weight:400;animation:enter 1.2s both}
main{padding:8vw 5vw;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:5vw;min-height:100svh}
main img{width:100%;height:66vh;object-fit:cover;transition:1s}
h2{font-size:clamp(42px,7vw,120px);letter-spacing:-.06em;margin:36px 0;font-weight:400}p{font-size:23px;line-height:1.45;min-height:145px}
button[aria-pressed=true]{background:${["black", "orangered", "sienna", "red", "#693eb2", "white"][i]};color:${i === 5 ? "black" : "white"}}
body>footer{padding:5vw}
${["h1{text-transform:uppercase;font-size:19vw}main img{border-radius:50% 50% 0 0}", "h1{font-weight:600}main{grid-template-columns:3fr 2fr}", "h1{margin:auto 0 0;font-family:Arial}main img{height:44vh}", "h1{font-style:italic;text-transform:uppercase;font-size:18vw;margin:0 auto auto}main img{order:2}", "h1{font-family:Arial;font-weight:bold}main img{border-radius:50%;height:auto;aspect-ratio:1}", "h1{font-family:Georgia;font-style:italic}main{display:block}main img{height:46vh}"][i]}
@keyframes enter{from{opacity:0;transform:translateY(50px) rotateX(75deg)}}@keyframes zoom{from{scale:1.4}to{scale:1.06}}
@media(max-width:700px){main{display:block}main img{height:40vh}section{padding:28px 6vw}header,footer{font-size:13px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important;translate:none!important}}
</style>
<section id="top"><img src="${art(i)}" alt=""><header><strong>${t.name}®</strong><a href="#work">${t.feature} ↘</a></header><h1>${t.name}</h1><footer>${tag}<a href="#work">Explore ↓</a></footer></section>
<main id="work"><img alt="${tag}" src="${art(i)}"><div>${t.feature}<h2></h2><p></p><button>01</button> <button>02</button> <button>03</button></div></main><footer>${t.name}®<a href="#top">Back to top ↑</a></footer>
<script>
const content=${JSON.stringify(entries)},photos=${JSON.stringify(i === 1 ? [1, 5, 6].map(art) : [])};
document.onpointermove=e=>document.body.style.setProperty('--x',(e.clientX/innerWidth-.5)*4+'%')
const buttons=document.querySelectorAll('button')
function select(n){
buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===n))
const image=document.querySelector('main img')
if(photos.length)image.src=photos[n]
image.style.objectPosition=['50% 50%','10% 20%','90% 80%'][n]
image.style.filter=['none','grayscale(1)','contrast(1.3)'][n]
document.querySelector('h2').textContent=content[2*n]
document.querySelector('p').textContent=content[2*n+1]
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.querySelector('main div').animate([{opacity:.2,translate:'0 20px'},{}],450)
}
buttons.forEach((b,n)=>b.onclick=()=>select(n));select(0)
</script></html>`,
  );
}
