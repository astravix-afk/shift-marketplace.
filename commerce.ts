// Server-only port definitions. Do not import provider secrets into the browser.
import { catalog, type Item } from "./registry.ts";
export interface Providers {
  session(request: Request): Promise<{ id: string; admin: boolean } | null>;
  authenticate(request: Request, method: "email" | "google"): Promise<Response>;
  checkout(user: string, item: string, usdCents: number): Promise<Response>;
  verifyWebhook(
    raw: Request,
  ): Promise<{
    event: string;
    user: string;
    item: string;
    cents: number;
    currency: string;
    state: "paid" | "revoked";
  }>;
  recordOnce(
    event: Awaited<ReturnType<Providers["verifyWebhook"]>>,
  ): Promise<void>;
  entitled(user: string, item: string): Promise<boolean>;
  privateDownload(item: string, ttlSeconds: number): Promise<Response>;
  history(user: string): Promise<Response>;
  validateAndUpdate(item: Item, request: Request): Promise<Response>;
}
export async function handle(request: Request, services?: Providers) {
  const fail = (status: number) => new Response(null, { status });
  if (!services) return fail(503);
  const url = new URL(request.url);
  const [, api, action, id] = url.pathname.split("/");
  if (api !== "api" || request.method !== "POST") return fail(404);
  if (action === "webhook") {
    const event = await services.verifyWebhook(request);
    const item = catalog.find((t) => t.id === event.item);
    if (
      !item?.price ||
      !item.url ||
      event.currency !== "usd" ||
      event.cents !== item.price * 100
    )
      return fail(400);
    await services.recordOnce(event);
    return fail(204);
  }
  if (request.headers.get("Origin") !== url.origin) return fail(403);
  if (action === "email" || action === "google")
    return services.authenticate(request, action);
  const user = await services.session(request);
  if (!user) return fail(401);
  if (action === "orders") return services.history(user.id);
  const item = catalog.find((t) => t.id === id);
  if (!item) return fail(404);
  if (action === "admin")
    return user.admin ? services.validateAndUpdate(item, request) : fail(403);
  if (!item.price || !item.url) return fail(404);
  if (action === "checkout")
    return services.checkout(user.id, id, item.price * 100);
  if (action === "download" && (await services.entitled(user.id, id)))
    return services.privateDownload(id, 60);
  return fail(403);
}
