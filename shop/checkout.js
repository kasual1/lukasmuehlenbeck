function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function getElement(id) {
  return document.getElementById(id);
}

function showError(message) {
  const errorNode = getElement("checkoutError");
  if (!errorNode) return;

  errorNode.hidden = false;
  errorNode.textContent = message;
}

function clearError() {
  const errorNode = getElement("checkoutError");
  if (!errorNode) return;

  errorNode.hidden = true;
  errorNode.textContent = "";
}

function updateBackLink(productId) {
  const backLink = getElement("checkoutBackLink");
  if (!backLink) return;

  backLink.href = productId
    ? `/shop/product.html?id=${encodeURIComponent(productId)}`
    : "/shop/index.html";
}

function getCachedProducts() {
  const cached = sessionStorage.getItem("shop-products");
  if (!cached) return null;

  try {
    return JSON.parse(cached);
  } catch {
    return null;
  }
}

async function fetchProducts() {
  const response = await fetch("/api/products");
  if (!response.ok) {
    throw new Error("Failed to load products");
  }

  const products = await response.json();
  sessionStorage.setItem("shop-products", JSON.stringify(products));
  return products;
}

async function loadProduct(productId) {
  const cached = getCachedProducts();
  if (cached) {
    const product = cached.find((item) => item.id === productId);
    if (product) {
      return product;
    }
  }

  const products = await fetchProducts();
  const product = products.find((item) => item.id === productId);

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
}

async function getStripeConfig() {
  const response = await fetch("/api/stripe-config");
  if (!response.ok) {
    throw new Error("Stripe config is unavailable");
  }

  return response.json();
}

async function mountCheckout(product, publishableKey) {
  if (typeof Stripe !== "function") {
    throw new Error("Stripe.js failed to load");
  }

  const stripe = Stripe(publishableKey);
  const embedRoot = getElement("checkoutEmbed");

  if (!embedRoot) {
    throw new Error("Checkout container is missing");
  }

  embedRoot.hidden = false;
  embedRoot.innerHTML = "";
  clearError();

  const checkout = await stripe.createEmbeddedCheckoutPage({
    fetchClientSecret: async () => {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priceId: product.priceId,
          productId: product.id,
        }),
      });

      if (!response.ok) {
        throw new Error("Checkout session could not be created");
      }

      const { clientSecret } = await response.json();
      if (!clientSecret) {
        throw new Error("Checkout session is missing a client secret");
      }

      return clientSecret;
    },
  });

  checkout.mount("#checkoutEmbed");
}

async function initializeCheckout() {
  const productId = getQueryParam("id");

  updateBackLink(productId);

  let product = null;
  if (productId) {
    try {
      product = await loadProduct(productId);
    } catch {
      showError("Produkt konnte nicht geladen werden.");
      return;
    }
  }

  if (!product) {
    showError("Waehle zuerst ein Produkt aus, bevor du zur Kasse gehst.");
    return;
  }

  try {
    const { publishableKey } = await getStripeConfig();
    await mountCheckout(product, publishableKey);
  } catch {
    showError("Checkout konnte nicht geladen werden. Bitte versuche es spaeter erneut.");
  }
}

initializeCheckout();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/shop/sw.js");
}