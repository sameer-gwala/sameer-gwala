const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers
  }
});

export class VisitorCounter {
  constructor(state) {
    this.storage = state.storage;
  }

  async fetch(request) {
    const { pathname } = new URL(request.url);

    if (request.method === "POST" && pathname === "/api/visit") {
      const count = await this.storage.transaction(async (transaction) => {
        const currentCount = await transaction.get("visitCount") ?? 0;
        const nextCount = currentCount + 1;
        await transaction.put("visitCount", nextCount);
        return nextCount;
      });
      return json({ count });
    }

    return json({ error: "Not found" }, 404);
  }
}

export default {
  async fetch(request, env) {
    const allowedOrigins = (env.ALLOWED_ORIGINS ?? "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
    const origin = request.headers.get("Origin");

    if (!allowedOrigins.length) {
      return json({ error: "Counter origins are not configured" }, 503);
    }

    if (!origin || !allowedOrigins.includes(origin)) {
      return json({ error: "Origin is not allowed" }, 403);
    }

    const corsHeaders = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const { pathname } = new URL(request.url);
    const isVisitRequest = request.method === "POST" && pathname === "/api/visit";
    if (!isVisitRequest) {
      return json({ error: "Not found" }, 404, corsHeaders);
    }

    const counterId = env.VISITOR_COUNTER.idFromName("portfolio-total");
    const counter = env.VISITOR_COUNTER.get(counterId);
    const response = await counter.fetch(new Request(`https://counter.internal${pathname}`, {
      method: request.method
    }));
    const headers = new Headers(response.headers);
    Object.entries(corsHeaders).forEach(([name, value]) => headers.set(name, value));
    headers.set("Cache-Control", "no-store");
    return new Response(response.body, {
      status: response.status,
      headers
    });
  }
};
