# Shift

Node 24, React, TypeScript and Vite. Install with `npm ci`, run `npm run dev` and visit http://localhost:5173. No credentials needed. Run `npm run build` for type checking and production bundling. Use `npx vite preview` on port 4173 and run `npm test` in another shell with Chromium at /usr/bin/chromium. This smoke test uses a fresh browser profile.

Deploy dist/ at the root of an HTTPS static host. Serve existing files first and rewrite other frontend paths to /index.html. Reserve /api for a separate server. Use immutable caching only for hashed files. Never publish the project root or use Vite development mode for production.

## Content

Edit brand in registry.ts, the logo and tokens in style.css and static title in index.html. Catalog lines are ordered oldest to newest, with featured priority from the beginning. Append Name|image number|category index|USD price (0 for free)|feature|description. Use unique lowercase-safe single word names. Supply public/demo/slug.html and public/covers/slug.webp. For an external site override url with a trusted HTTPS address that allows framing. Only use same-origin HTML for Free downloads. Set url to undefined for concepts.

### Motion editions

All 24 editions ship as self-contained HTML files. To edit a story, update motion/editions.mjs. Each entry defines its direction, three image numbers, paper and ink colors, masthead, opening caption, two scene descriptions and three selectable entries. Treat copy as trusted HTML. The motion folder contains the layout, scroll controller, 2D choreography and procedural Three.js models. Run `npm run demos` after editing these files. This regenerates public/demo without changing the marketplace. Three.js is bundled inline with its MIT notice for the ten WebGL editions. No external models or CDN calls are needed. The catalog artwork is drawn from two generated photo sheets. The demo modes and numeric examples are illustrative. They do not activate device features or make transactions.

To refresh covers, run `python -m http.server 5295 -b 127.0.0.1 -d public` then `node check-motion.mjs` in another terminal with a WebGL-capable Chromium. Set CHROME to a local executable if needed. Use `node check-motion.mjs mobile` to test phone layouts and no-WebGL fallback without rewriting covers. The ONLY environment variable takes comma-separated slugs for selective runs. Run the generator again after changing covers to update the offline fallbacks.

The Free demos allow customization for personal or commercial sites, excluding redistribution as templates. Pro pages are public demonstrations only. No paid production packages are included. The sample imagery is generated with OpenAI ImageGen (source sheet in generated_images, WebP exports in public). The covers are rendered screenshots of the demos. Inter via Fontsource (OFL) and Lucide icons (ISC). Review product likenesses, brand clearance, licenses and commercial terms before launch.

## Commercial integration

Bookmarks are localStorage keys on this device. /login, /signup, /account, /checkout/forma and /admin show unconfigured states. commerce.ts defines an unmounted server handler and provider interfaces. Supplying environment values alone does not activate them. Implement server adapters and wire the UI before enabling controls.

Use secure HttpOnly sessions, OAuth state and PKCE, origin validation, rate limits and administrator roles. Store users, versioned catalog prices, orders, unique event IDs and entitlements in a transactional database. Verify payment signatures against the raw request, reconcile provider orders and amounts, and handle refunds and out-of-order events before granting access. Keep packages in private storage and issue short-lived signed links only after entitlement checks. Do not rely on client redirects. Host untrusted previews on an isolated origin. Add integration tests for authentication, webhook replay, refunds, downloads and admin authorization before launch.

## GitHub Pages

Run `npm run build:pages` on Node 24 and publish only the contents of dist to the root of the gh-pages branch. The build targets /shift-marketplace./ including the trailing dot in the repository name. Adjust the base in package.json after renaming. In Settings → Pages, select Deploy from a branch, gh-pages, /(root). Verify your plan supports Pages from private repositories. The rendered site and its browser assets are typically public even if the repository is private. Use this for a demo only. Use a commercial host for the marketplace launch.

For a Pages smoke test, serve the built dist directory mounted at /shift-marketplace./ on 127.0.0.1 port 5188 and run `node qa.mjs` on Linux. It checks all detail pages, preview wrappers, demos and cover assets, then exercises the motion filter, mobile iframe and two interactive demos with reduced motion enabled.
