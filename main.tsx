import { useState, useRef, useLayoutEffect, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Bookmark,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Menu,
  X,
  Monitor,
  Tablet,
  Smartphone,
  Search,
} from "lucide-react";
import { brand, catalog, categories, type Item } from "./registry";
import "@fontsource-variable/inter";
import "./style.css";
document.documentElement.style.setProperty("--accent", brand.accent);
const siteBase = import.meta.env.BASE_URL.replace(/\/$/, "");
function siteUrl(url: string | undefined) {
  return url?.startsWith("/") && !url.startsWith("//") ? siteBase + url : url;
}
const [, route, id] = location.pathname.slice(siteBase.length).split("/");
const current = catalog.find((t) => t.id === id);
const money = (t: Item) => (t.price ? "$" + t.price : "Free");
const path = (t: Item) => "/template/" + t.id;
function Logo() {
  return (
    <a className="logo" href={siteUrl("/")}>
      <i />
      {brand.name}
    </a>
  );
}
function Header() {
  const [open, toggle] = useState(false);
  return (
    <header>
      <Logo />
      <nav className={open ? "open" : ""}>
        {[
          ["templates", "Templates"],
          ["free", "Free"],
          ["pro", "Pro"],
          ["#faq", "FAQ"],
        ].map(([url, label]) => (
          <a
            onClick={() => toggle(false)}
            key={url}
            className={route === url ? "on" : ""}
            href={siteUrl("/" + url)}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="row">
        <a aria-label="Saved templates" href={siteUrl("/saved")}>
          <Bookmark size={20} />
        </a>
        <a className="pill" href={siteUrl("/login")}>
          Sign in <ArrowUpRight size={16} />
        </a>
        <button
          aria-label="Menu"
          className="mobile"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
function Poster({ t }: { t: Item }) {
  return (
    <div className="poster">
      <img
        loading={catalog.indexOf(t) < 3 ? "eager" : "lazy"}
        src={siteUrl("/covers/" + t.id + ".webp")}
        alt={t.name + " website preview"}
      />
    </div>
  );
}
function Stage({ pro = false }) {
  const list = catalog.filter((t) => t.url && (!pro || t.price)).slice(0, 6);
  const [index, set] = useState(1),
    start = useRef(0);
  function move(n: number) {
    set((i) => (i + n + list.length) % list.length);
  }
  return (
    <>
      <section className={pro ? "hero premium" : "hero"}>
        <small>
          {pro ? "The private selection" : "Animated website templates"}
        </small>
        <h1>
          {pro ? brand.name + " Pro" : "Websites in motion"}
          <mark>.</mark>
        </h1>
        <p>
          {pro
            ? "Cinematic design for ambitious brands."
            : "Discover free and premium templates built to move."}
        </p>
        {!pro && (
          <a className="pill white" href={siteUrl("/templates")}>
            Explore templates <ArrowUpRight size={18} />
          </a>
        )}
      </section>
      <div
        className="stage"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          let d = start.current - e.changedTouches[0].clientX;
          if (Math.abs(d) > 40) move(Math.sign(d));
        }}
        onMouseMove={(e) =>
          e.currentTarget.style.setProperty(
            "--x",
            (e.clientX / innerWidth - 0.5) * 3 + "%",
          )
        }
      >
        {list.map((t, i) => {
          const d = (i - index + list.length) % list.length;
          const side = d === 1 ? 1 : d === list.length - 1 ? -1 : 0;
          return (
            <a
              key={t.id}
              href={siteUrl(path(t))}
              tabIndex={!side && d ? -1 : 0}
              aria-label={"View " + t.name}
              className={
                d === 0
                  ? "focus"
                  : side === 1
                    ? "right"
                    : side
                      ? "left"
                      : "hidden"
              }
              onClick={(e) => {
                if (side) {
                  e.preventDefault();
                  move(side);
                }
              }}
            >
              <Poster t={t} />
            </a>
          );
        })}
      </div>
      <div className="controls row">
        <button aria-label="Previous" onClick={() => move(-1)}>
          <ArrowLeft />
        </button>
        {list.map((t, i) => (
          <button
            aria-label={t.name}
            key={i}
            className={i === index ? "active" : ""}
            onClick={() => set(i)}
          />
        ))}
        <button aria-label="Next" onClick={() => move(1)}>
          <ArrowRight />
        </button>
      </div>
    </>
  );
}
function Save({ t }: { t: Item }) {
  const [saved, set] = useState(!!localStorage.getItem(t.id));
  return (
    <button
      aria-label={"Save " + t.name}
      aria-pressed={saved}
      onClick={() => {
        if (saved) localStorage.removeItem(t.id);
        else localStorage.setItem(t.id, "1");
        set(!saved);
        dispatchEvent(new Event("saved"));
      }}
    >
      <Bookmark fill={saved ? "currentColor" : "none"} size={20} />
    </button>
  );
}
function Grid({ items }: { items: Item[] }) {
  return (
    <div className="grid">
      {items.map((t) => (
        <article key={t.id}>
          <a href={siteUrl(path(t))}>
            <Poster t={t} />
          </a>
          <div className="row">
            <a href={siteUrl(path(t))}>{t.name}</a>
            <span>{money(t)}</span>
            <Save t={t} />
          </div>
          <aside>
            {t.category} ·{" "}
            {t.url ? (
              <a href={siteUrl("/preview/" + t.id)}>
                {t.spatial ? "3D demo" : "Live demo"} ↗
              </a>
            ) : (
              "Concept only"
            )}
          </aside>
        </article>
      ))}
    </div>
  );
}
function Browse() {
  const [motion, setMotion] = useState(
    new URLSearchParams(location.search).get("motion") === "3d"
      ? "Interactive 3D"
      : "All motion",
  );
  const [q, Q] = useState(""),
    [category, C] = useState(
      new URLSearchParams(location.search).get("category") || "",
    ),
    [tier, T] = useState("All"),
    [sort, S] = useState("Featured");
  const [, refresh] = useState(0);
  useEffect(() => {
    function update() {
      refresh((i) => i + 1);
    }
    addEventListener("saved", update);
    return () => removeEventListener("saved", update);
  }, []);
  const items = catalog.filter(
    (t) =>
      (route !== "saved" || localStorage.getItem(t.id)) &&
      (route !== "free" || !t.price) &&
      (route !== "pro" || t.price) &&
      (!category || t.category === category) &&
      (motion === "All motion" ||
        t.spatial === (motion === "Interactive 3D")) &&
      (tier === "All" || (tier === "Free") === !t.price) &&
      (t.name + " " + t.category + " " + t.description)
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (sort === "Newest") items.reverse();
  if (sort.startsWith("Price"))
    items.sort(
      (a, b) => (a.price - b.price) * (sort.endsWith("high") ? 1 : -1),
    );
  return (
    <>
      {route === "pro" && <Stage pro />}
      <main>
        <h2>
          {route === "saved"
            ? "Saved templates"
            : route === "free"
              ? "Free collection"
              : route === "pro"
                ? "Pro collection"
                : "All templates"}
        </h2>
        <div className="filters">
          <label>
            <Search size={18} />
            <input
              type="search"
              placeholder="Search templates"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
          </label>
          {[
            ["Category", category, C, ["", ...categories]],
            [
              "Motion",
              motion,
              setMotion,
              ["All motion", "Interactive 3D", "Editorial"],
            ],
            ...(["free", "pro"].includes(route)
              ? []
              : [["Collection", tier, T, ["All", "Free", "Pro"]] as const]),
            [
              "Sort",
              sort,
              S,
              ["Featured", "Newest", "Price low to high", "Price high to low"],
            ],
          ].map(([title, value, set, options]: any) => (
            <select
              key={title}
              aria-label={title}
              value={value}
              onChange={(e) => set(e.target.value)}
            >
              {options.map((o: string) => (
                <option value={o} key={o}>
                  {o || "All categories"}
                </option>
              ))}
            </select>
          ))}
        </div>
        {items.length ? (
          <Grid items={items} />
        ) : (
          <p>
            No templates here yet.{" "}
            <a href={siteUrl("/templates")}>Browse everything ↗</a>
          </p>
        )}
        {route === "saved" && (
          <a href={siteUrl("/account")}>Your dashboard ↗</a>
        )}
      </main>
    </>
  );
}
function Home() {
  useLayoutEffect(() => {
    if (location.hash === "#faq")
      document.getElementById("faq")?.scrollIntoView();
  }, []);
  return (
    <>
      <Stage />
      <main>
        {["Free", "Pro"].map((n, i) => (
          <section key={n}>
            <h2>
              <a href={siteUrl("/" + n.toLowerCase())}>{n} collection ↗</a>
            </h2>
            <Grid
              items={catalog
                .filter((t) => t.url && !!t.price === !!i)
                .slice(0, 3)}
            />
          </section>
        ))}
      </main>
      <div className="rail">
        {categories.map((c) => (
          <a
            key={c}
            href={siteUrl("/templates?category=" + encodeURIComponent(c))}
          >
            {c} ↗
          </a>
        ))}
      </div>
      <main>
        <small>Motion studies</small>
        <h2>Try it in motion.</h2>
        <div className="grid">
          {["Runway reveal", "Exploded headphones", "Charging case"].map(
            (n, i) => (
              <a
                key={n}
                href={siteUrl("/preview/" + catalog[[0, 4, 11][i]].id)}
              >
                <Poster t={catalog[[0, 4, 11][i]]} />
                {n} ↗
              </a>
            ),
          )}
        </div>
        <section className="grid benefits">
          {[
            "Preview at three sizes",
            "Save picks on this device",
            "Edit free sites offline",
          ].map((n, i) => (
            <div key={n}>
              <mark>0{i + 1} /</mark>
              <h3>{n}</h3>
            </div>
          ))}
        </section>
        <h2 id="faq">FAQ</h2>
        {[
          [
            "How do I use a free template?",
            "Open a live Free listing and download the HTML file. Edit the copy and styles in a text editor, then upload it as index.html.",
          ],
          [
            "Can I buy Pro today?",
            "Pro demos are open to everyone. Checkout and licensing are pending configuration.",
          ],
          [
            "Can I use a free design for a client?",
            "Yes. You may customize it for commercial sites. Redistribution as a template is excluded.",
          ],
          [
            "Where are my saved designs?",
            "Use the bookmark in the navigation. Your list stays in this browser.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <h2>
          <a href={siteUrl("/templates")}>
            Find your next site <mark>↗</mark>
          </a>
        </h2>
      </main>
    </>
  );
}
function Detail({ t }: { t: Item }) {
  return (
    <main>
      <div className="detail">
        <a href={siteUrl(t.url ? "/preview/" + t.id : "#concept")}>
          <Poster t={t} />
        </a>
        <div id="concept">
          <small>
            {t.price ? "Pro" : "Free"} / {t.category}
          </small>
          <h2>
            {t.name} <Save t={t} />
          </h2>
          <p>{t.description}</p>
          <p>
            {t.spatial
              ? "Scroll through the model and drag to rotate it."
              : "Scroll through the story and explore the final collection."}
          </p>
          <p>
            {t.url ? "Includes" : "Concept"} · {t.feature}
            <br />
            HTML / CSS / JavaScript{t.spatial && " / Three.js"}
          </p>
          {t.url ? (
            <div className="row">
              <a className="pill white" href={siteUrl("/preview/" + t.id)}>
                Live demo ↗
              </a>
              {t.price ? (
                <a className="pill" href={siteUrl("/checkout/" + t.id)}>
                  Checkout · {money(t)}
                </a>
              ) : (
                <a download href={siteUrl(t.url)} className="pill">
                  Get template
                </a>
              )}
            </div>
          ) : (
            <b>Concept only · {money(t)}</b>
          )}
          <p>
            {t.price || !t.url
              ? "Preview only. No production license available."
              : "Commercial sites allowed. No template redistribution."}
          </p>
        </div>
      </div>
      {t.url && (
        <>
          <h2>Mobile view</h2>
          <iframe
            title="Mobile view"
            src={siteUrl(t.url)}
            width="390"
            height="640"
            loading="lazy"
          />
        </>
      )}
      <h2>Related designs</h2>
      <Grid
        items={catalog
          .filter((x) => x !== t && !!x.price === !!t.price)
          .slice(0, 3)}
      />
    </main>
  );
}
function Preview({ t }: { t: Item }) {
  const [width, set] = useState(innerWidth < 600 ? 390 : 1440),
    [view, V] = useState(innerWidth);
  useEffect(() => {
    function resize() {
      V(innerWidth);
    }
    addEventListener("resize", resize);
    return () => removeEventListener("resize", resize);
  }, []);
  const scale = Math.min(1, view / width);
  return (
    <div className="preview">
      <header>
        <a href={siteUrl(path(t))}>← {t.name}</a>
        <div className="row">
          {[Monitor, Tablet, Smartphone].map((Icon, i) => (
            <button
              key={i}
              aria-label={["Desktop", "Tablet", "Mobile"][i]}
              className={width === [1440, 768, 390][i] ? "on" : ""}
              onClick={() => set([1440, 768, 390][i])}
            >
              <Icon size={19} />
            </button>
          ))}
        </div>
        <a href={siteUrl(t.url)} target="_blank" rel="noopener">
          Open ↗
        </a>
      </header>
      <iframe
        title={t.name}
        src={siteUrl(t.url)}
        style={{
          width,
          maxWidth: "none",
          height: "calc((100dvh - 76px) / " + scale + ")",
          transform: "translateX(-50%) scale(" + scale + ")",
        }}
      />
    </div>
  );
}
function Account() {
  const signup = route === "signup";
  return (
    <main>
      <h2>
        {
          {
            admin: "Catalog management",
            account: "Your dashboard",
            checkout: "Checkout",
            signup: "Create account",
            login: "Sign in",
          }[route]
        }
      </h2>
      {route === "checkout" && current ? (
        <>
          <h3>
            {current.name} · {money(current)} USD
          </h3>
          <p>Pro license · one project. Payments are not configured.</p>
          <button disabled>Purchase unavailable</button>{" "}
          <a href={siteUrl(path(current))}>Back to design</a>
        </>
      ) : route === "admin" ? (
        <>
          <p>
            Read only · administrator authentication and storage unconfigured.
          </p>
          {catalog.map((t) => (
            <details key={t.id}>
              <summary>
                {t.name} · {money(t)}
              </summary>
              {t.url || "Concept only"} <button disabled>Edit</button>
            </details>
          ))}
        </>
      ) : route === "account" ? (
        <>
          <a href={siteUrl("/saved")}>Saved designs ↗</a>
          <h3>Purchased library</h3>
          <p>Sign-in required for verified downloads.</p>
          <h3>Order history</h3>
          <p>Order service unconfigured.</p>
        </>
      ) : (
        <div className="auth">
          <p>Email and Google authentication are not configured.</p>
          <input disabled placeholder="Email" />
          <input disabled placeholder="Password" />
          <button disabled>{signup ? "Sign up" : "Sign in"}</button>
          <button disabled>Continue with Google</button>
          <a href={siteUrl(signup ? "/login" : "/signup")}>
            {signup ? "Sign in" : "Create account"} ↗
          </a>
          <a href={siteUrl("/account")}>Guest dashboard →</a>
        </div>
      )}
    </main>
  );
}
if (route) document.title = (current?.name || route) + " — " + brand.name;
createRoot(document.getElementById("root")!).render(
  route === "preview" && current?.url ? (
    <Preview t={current} />
  ) : (
    <>
      <Header />
      {!route ? (
        <Home />
      ) : route === "template" && current ? (
        <Detail t={current} />
      ) : ["free", "pro", "saved", "templates"].includes(route) ? (
        <Browse />
      ) : ["admin", "account", "login", "signup", "checkout"].includes(
          route,
        ) ? (
        <Account />
      ) : (
        <main>
          Page unavailable · <a href={siteUrl("/")}>Home</a>
        </main>
      )}
      <footer>
        <Logo />
        <a href={siteUrl("/templates")}>Templates</a>
        <a href={siteUrl("/account")}>Dashboard</a>
        <a href="#">Back ↑</a>
      </footer>
    </>
  ),
);
