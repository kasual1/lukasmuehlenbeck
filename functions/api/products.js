export async function onRequestGet(context) {
  const { env } = context;
  const secretKey = env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    return new Response(JSON.stringify({ error: "Stripe key not configured" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const params = new URLSearchParams({ active: "true", limit: "100" });
  params.append("expand[]", "data.default_price");

  const stripeResponse = await fetch(
    `https://api.stripe.com/v1/products?${params}`,
    { headers: { Authorization: `Bearer ${secretKey}` } }
  );

  if (!stripeResponse.ok) {
    return new Response(JSON.stringify({ error: "Failed to fetch products" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }

  const data = await stripeResponse.json();

  const products = data.data
    .filter((p) => p.default_price)
    .map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description ?? "",
      priceId: p.default_price.id,
      amount: p.default_price.unit_amount,
      currency: p.default_price.currency,
      imageUrl: p.images[0] ?? null,
    }));

  return new Response(JSON.stringify(products), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
