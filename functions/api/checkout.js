function json(body, init = {}) {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  headers.set("Cache-Control", "no-store");

  return new Response(JSON.stringify(body), {
    ...init,
    headers,
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const secretKey = env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    return json({ error: "Stripe key not configured" }, { status: 500 });
  }

  let priceId;
  let productId;
  try {
    const body = await request.json();
    priceId = body.priceId;
    productId = body.productId;
  } catch {
    return json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!priceId || typeof priceId !== "string" || !priceId.startsWith("price_")) {
    return json({ error: "Invalid priceId" }, { status: 400 });
  }

  if (productId != null && (typeof productId !== "string" || productId.length === 0)) {
    return json({ error: "Invalid productId" }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const returnUrl = new URL("/shop/success.html", origin);

  if (productId) {
    returnUrl.searchParams.set("id", productId);
  }
  returnUrl.searchParams.set("session_id", "{CHECKOUT_SESSION_ID}");

  const params = new URLSearchParams({
    mode: "payment",
    ui_mode: "embedded_page",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": "1",
    "shipping_address_collection[allowed_countries][0]": "DE",
    "shipping_address_collection[allowed_countries][1]": "AT",
    "shipping_address_collection[allowed_countries][2]": "CH",
    return_url: returnUrl.toString(),
  });

  const stripeResponse = await fetch(
    "https://api.stripe.com/v1/checkout/sessions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    }
  );

  if (!stripeResponse.ok) {
    return json({ error: "Failed to create checkout session" }, { status: 502 });
  }

  const session = await stripeResponse.json();

  if (!session.client_secret) {
    return json({ error: "Missing checkout client secret" }, { status: 502 });
  }

  return json({ clientSecret: session.client_secret, sessionId: session.id });
}
