import { mkdirSync, copyFileSync, writeFileSync } from "node:fs";
import { catalog } from "./registry.ts";

// GitHub Pages serves static files only. Provide an entry for every deep link.
const routes = [
  "templates",
  "free",
  "pro",
  "saved",
  "login",
  "signup",
  "account",
  "admin",
];
for (const item of catalog) {
  routes.push("template/" + item.id);
  if (item.url) routes.push("preview/" + item.id);
  if (item.url && item.price) routes.push("checkout/" + item.id);
}
for (const route of routes) {
  mkdirSync("dist/" + route, { recursive: true });
  copyFileSync("dist/index.html", "dist/" + route + "/index.html");
}
copyFileSync("dist/index.html", "dist/404.html");
writeFileSync("dist/.nojekyll", "");
