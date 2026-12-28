// Image choreography. The two transitions are reversible and driven by native scrolling.
function paper(kind, stage, frames) {
  const cuts = { veil: 9, fold: 5, strip: 6, track: 8, layers: 4, gig: 12 };
  const count = cuts[kind],
    tiles = [];
  if (count) {
    for (let i = 0; i < count; i++) {
      const sheet = document.createElement("div");
      sheet.className = "tile";
      const row = ["strip", "layers", "track"].includes(kind);
      sheet.style.clipPath = row
        ? "inset(" +
          (100 * i) / count +
          "% 0 " +
          (100 - (100 * (i + 1)) / count) +
          "% 0)"
        : "inset(0 " +
          (100 - (100 * (i + 1)) / count) +
          "% 0 " +
          (100 * i) / count +
          "%)";
      const crop = document.createElement("div");
      crop.style.backgroundSize = "cover";
      crop.style.backgroundPosition = "center";
      sheet.append(crop);
      stage.append(sheet);
      tiles.push(crop);
    }
  }
  const counter = document.createElement("div");
  counter.className = "data";
  stage.parentElement.append(counter);
  const metrics = {
    summit: ["m", 1850, 3412],
    track: ["km/h", 0, 284],
    layers: ["m", 1400, 3210],
    strip: ["fps", 1, 24],
    portal: ["m²", 0, 312],
    gig: ["Hz", 40, 960],
  };
  let previous = -1;
  const clamp = (t) => Math.max(0, Math.min(t, 1));
  return (p, a, b, c, x, y) => {
    const j = p > 1 ? 1 : 0,
      t = j ? b : a;
    const movement = Math.sin(Math.PI * t);
    if (metrics[kind]) {
      const [unit, start, end] = metrics[kind];
      counter.textContent =
        Math.round(start + ((end - start) * (a + b)) / 2) + " " + unit;
      counter.style.opacity = (1 - c) * clamp(p * 6);
    }
    if (count) {
      const show = t > 0 && t < 1;
      if (previous !== j) {
        for (const crop of tiles)
          crop.style.backgroundImage = "url(" + frames[j + 1].src + ")";
        previous = j;
      }
      tiles.forEach((el, i) => {
        el.parentElement.hidden = !show;
        if (!show) return;
        const d = i % 2 === 0 ? 1 : -1;
        const delay =
          (kind === "veil"
            ? Math.abs(0.5 - i / (count - 1)) * 2
            : i / (count - 1)) * 0.33;
        const u = clamp((t - delay) / 0.67);
        const shift = (1 - u) ** 2 * 110;
        const mask = {
          veil: "translateY(" + shift + "%)",
          track: "translateX(" + shift + "%) skewX(" + movement * 10 + "deg)",
          strip: "translateX(" + d * shift + "%)",
          fold: "translateY(" + d * shift + "%)",
          layers: "translateY(" + shift + "%)",
          gig: "translateY(" + d * shift + "%)",
        };
        el.style.transform =
          mask[kind] + " scale(" + (1.045 + (1 - u) * 0.45) + ")";
      });
      if (show) {
        frames[j].style.clipPath = "none";
        frames[j].style.transform = "scale(" + (1.045 + 0.25 * t) + ")";
        frames[j + 1].style.clipPath = "inset(100%)";
      }
    }
    if (["book", "contact", "studio"].includes(kind)) {
      stage.style.perspective = "1400px";
      if (t > 0 && t < 1) {
        const page = frames[j + 1];
        page.style.clipPath = "none";
        page.style.transformOrigin = kind === "book" ? "left" : "center";
        page.style.transform =
          kind === "book"
            ? "rotateY(" + -100 * (1 - t) + "deg) scale(1.05)"
            : "translateY(" +
              (1 - t) * 115 +
              "%) rotate(" +
              (1 - t) * (j ? 16 : -16) +
              "deg) scale(1.06)";
        frames[j].style.transform =
          "scale(" + (1.04 - 0.36 * t) + ") rotate(" + t * 8 + "deg)";
      }
    }
    if (kind === "summit")
      frames[j + 1].style.transform =
        "scale(" +
        (1.05 + 0.3 * (1 - t)) +
        ") translateY(" +
        movement * 7 +
        "%)";
    if (kind === "pool")
      frames[j + 1].style.clipPath =
        "ellipse(" +
        t * 100 +
        "% " +
        t * 77 +
        "% at " +
        (50 + x * 10) +
        "% 45%)";
    if (kind === "plate" || kind === "recipe")
      frames[j + 1].style.transform =
        "rotate(" + (1 - t) * 42 + "deg) scale(" + (1.05 + 0.9 * (1 - t)) + ")";
    if (kind === "portal")
      frames[j + 1].style.transform =
        "perspective(900px) rotateX(" +
        (1 - t) * 35 +
        "deg) scale(" +
        (1 + 0.7 * (1 - t)) +
        ")";
  };
}
