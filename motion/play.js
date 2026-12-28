function play(studio) {
  const $ = (q) => document.querySelector(q);
  const kind = document.body.className;
  const product = !!studio,
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const visual = $(".visual"),
    canvas = $("canvas"),
    hero = $("h1"),
    track = $("main");
  const chapters = [...document.querySelectorAll("article")];
  const pictures = [...document.querySelectorAll(".frame")];
  const paperMotion = product ? null : paper(kind, visual, pictures);
  const switches = [...document.querySelectorAll(".options button")];
  const panels = [...document.querySelectorAll(".note")];
  const progress = $("progress");
  const clamp = (x) => Math.max(0, Math.min(1, x)),
    ease = (x) => {
      x = clamp(x);
      return x * x * (3 - 2 * x);
    };
  let draw,
    n = 0,
    x = 0,
    y = 0,
    drag = null,
    rotation = 0,
    last = "",
    scheduled = false,
    active = 0;
  if (
    product &&
    canvas.getContext("webgl2", { alpha: true, antialias: true })
  ) {
    try {
      draw = studio(
        canvas,
        kind,
        getComputedStyle(document.body).getPropertyValue("--ink").trim(),
        hero.textContent,
      );
      visual.classList.add("ready");
    } catch (e) {
      console.warn("Using photo mode", e);
    }
  }
  function render() {
    scheduled = false;
    const mobile = innerWidth < 760,
      r = reduce.matches;
    const p =
      clamp(scrollY / Math.max(1, track.offsetHeight - innerHeight)) * 3;
    const a = ease((p - 0.05) / 0.82),
      b = ease((p - 1.05) / 0.83),
      c = ease((p - 2.08) / 0.78);
    const state = Math.round(p);
    progress.value = p / 3;
    if (state !== active) {
      active = state;
      $("#count").textContent = "0" + (state + 1);
      document.body.dataset.step = state;
    }
    chapters.forEach((el, i) => {
      const d = p - i;
      el.style.opacity = 1 - ease((Math.abs(d) - 0.19) / 0.34);
      el.style.transform = r ? "none" : "translateY(" + -d * 16 + "svh)";
      el.inert = i !== state;
    });
    if (!r)
      hero.style.transform =
        "translate3d(" +
        x * 9 +
        "px," +
        y * 6 +
        "px,0) scale(" +
        (1 + 0.13 * a) +
        ")";
    if (product) {
      const q = r ? state / 3 : p / 3;
      const A = r ? +(state > 0) : a,
        B = r ? +(state > 1) : b;
      visual.style.transform = mobile
        ? "none"
        : "translateX(" + -40 * (A - B) + "vw)";
      if (draw) {
        const settle =
          kind === "terrain" || kind === "shelf" ? 0 : r ? +(state === 3) : c;
        const args = [
          A * (1 - settle),
          B * (1 - settle),
          n,
          rotation + (r ? 0 : x * 0.15),
          r ? 0 : y * 0.12,
        ];
        const key = args.join("/") + innerWidth + innerHeight;
        if (last !== key) {
          draw(...args);
          last = key;
        }
      } else {
        const poster = visual.querySelector(".backup");
        poster.style.transform = r
          ? "none"
          : "scale(" +
            (1 + 0.08 * Math.sin(q * 6)) +
            ") rotate(" +
            5 * Math.sin(q * 6) +
            "deg)";
        poster.style.filter = "hue-rotate(" + n * 69 + "deg)";
      }
    } else {
      const style = visual.dataset.fx;
      pictures.forEach((img, i) => {
        const enter = i === 0 ? 1 : i === 1 ? a : b;
        const u = r ? +(i <= state) : enter;
        let mask = "inset(0 " + (100 - u * 100) + "% 0 0)",
          move = "",
          s = 1.22 - 0.22 * u;
        if (style === "iris") mask = "circle(" + u * 76 + "% at 50% 50%)";
        if (style === "curtain") mask = "inset(0 " + (1 - u) * 50 + "%)";
        if (style === "lift") mask = "inset(" + (1 - u) * 100 + "% 0 0)";
        if (style === "cross") {
          mask = "none";
          img.style.opacity = u;
        }
        if (style === "card") {
          mask = "none";
          move =
            "translateY(" +
            (1 - u) * 135 +
            "%) rotate(" +
            (1 - u) * 22 +
            "deg)";
        }
        if (style === "wipe")
          mask =
            "polygon(0 0," +
            u * 130 +
            "% 0," +
            (u * 130 - 30) +
            "% 100%,0% 100%)";
        if (i === 0) mask = "none";
        img.style.clipPath = mask;
        img.style.transform = r
          ? "none"
          : move +
            " translate(" +
            x * 1.7 +
            "%," +
            y * 1.5 +
            "%) scale(" +
            (s + 0.045 + Math.max(0, p - i) * 0.085) +
            ")";
      });
      if (!r) paperMotion(p, a, b, c, x, y);
      visual.style.setProperty("--a", a);
      visual.style.setProperty("--b", b);
      visual.style.setProperty("--move", (r ? 0 : x * 2) + "%");
    }
  }
  function queue() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(render);
    }
  }
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  reduce.addEventListener("change", queue);
  addEventListener("pointermove", (e) => {
    if ((reduce.matches || active === 3) && !drag) return;
    x = e.clientX / innerWidth - 0.5;
    y = e.clientY / innerHeight - 0.5;
    if (drag) rotation = drag.rot + (e.clientX - drag.x) * 0.012;
    queue();
  });
  if (draw) {
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      drag = { rot: rotation, x: e.clientX };
    };
    canvas.onlostpointercapture = () => (drag = null);
    canvas.onkeydown = (e) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        rotation += e.key === "ArrowLeft" ? -0.35 : 0.35;
        e.preventDefault();
        queue();
      }
    };
  } else canvas?.remove();
  const price = $("output"),
    range = $("input[type=range]"),
    gift = $("input[type=text]");
  function update() {
    if (range)
      price.textContent =
        range.value +
        " GPU hours  /  $" +
        (+range.value * [0.32, 0.79, 1.25][n]).toFixed(2);
    if (gift)
      price.textContent =
        "For " +
        (gift.value.trim() || "you") +
        "  ·  " +
        switches[n].textContent;
    if (kind === "tower")
      price.textContent = "$" + [16, 49, 129][n] + " / month";
  }
  if (range) range.oninput = update;
  if (gift) gift.oninput = update;
  function choose(j) {
    n = j;
    switches.forEach((btn, i) => {
      btn.setAttribute("aria-pressed", i === n);
      panels[i].hidden = i !== n;
    });
    if (!product) {
      const alt = $(".choice");
      alt.src = pictures[n].src;
      if (!reduce.matches)
        alt.animate(
          [
            { clipPath: "inset(100% 0 0)", scale: 1.12 },
            { clipPath: "inset(0)", scale: 1 },
          ],
          { duration: 580, easing: "cubic-bezier(.2,.7,.2,1)" },
        );
    }
    if (draw && !reduce.matches) {
      const from = rotation,
        to = rotation + 0.64,
        time = performance.now();
      function tick(now) {
        if (drag || n !== j) return;
        rotation = from + (to - from) * ease((now - time) / 630);
        queue();
        if (now - time < 630) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    update();
    queue();
  }
  switches.forEach((btn, i) => (btn.onclick = () => choose(i)));
  if (kind === "pods") {
    const remaining = () => {
      const t = Math.max(
        0,
        Math.floor((Date.UTC(2028, 0, 1) - Date.now()) / 1000),
      );
      price.textContent = t
        ? Math.floor(t / 86400) +
          "d  " +
          [3600, 60, 1]
            .map((m, i) =>
              String(Math.floor(t / m) % (i ? 60 : 24)).padStart(2, "0"),
            )
            .join(" : ")
        : "Collection released";
    };
    remaining();
    setInterval(remaining, 1000);
  }
  function jump(i) {
    scrollTo({
      top: ((track.offsetHeight - innerHeight) * i) / 3,
      behavior: reduce.matches ? "instant" : "smooth",
    });
  }
  $(".skip").onclick = () => jump(active === 3 ? 0 : 3);
  $(".next").onclick = () => jump((active + 1) % 4);
  if (!reduce.matches)
    document.querySelectorAll("h1 span").forEach((el, i) =>
      el.animate(
        [
          { opacity: 0, translate: "0 45%", rotate: "5deg" },
          { opacity: 1, translate: "0 0", rotate: "0deg" },
        ],
        {
          duration: 840,
          delay: 35 * i,
          easing: "cubic-bezier(.18,.78,.25,1)",
          fill: "backwards",
        },
      ),
    );
  update();
  render();
}
