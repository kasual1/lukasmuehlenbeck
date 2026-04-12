export async function onRequestPost(context) {
  const { request, env } = context;
  const secretKey = env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    return new Response(JSON.stringify({ error: "Stripe key not configured" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  let priceId;
  try {
    const body = await request.json();
    priceId = body.priceId;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!priceId || typeof priceId !== "string" || !priceId.startsWith("price_")) {
    return new Response(JSON.stringify({ error: "Invalid priceId" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const origin = new URL(request.url).origin;

  const params = new URLSearchParams({
    mode: "payment",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": "1",
    success_url: `${origin}/shop/?order=success`,
    cancel_url: `${origin}/shop/`,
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
    return new Response(
      JSON.stringify({ error: "Failed to create checkout session" }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }

  const session = await stripeResponse.json();

  return new Response(JSON.stringify({ url: session.url }), {
    headers: { "Content-Type": "application/json" },
  });
}
