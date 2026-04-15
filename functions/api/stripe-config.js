function json(body, init = {}) {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");

  return new Response(JSON.stringify(body), {
    ...init,
    headers,
  });
}

export async function onRequestGet(context) {
  const publishableKey = context.env.STRIPE_PUBLISHABLE_KEY;

  if (!publishableKey || typeof publishableKey !== "string" || !publishableKey.startsWith("pk_")) {
    return json({ error: "Stripe publishable key not configured" }, {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return json({ publishableKey }, {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
  });
}