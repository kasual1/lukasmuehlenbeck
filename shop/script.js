// Placeholder product data.
// Each object maps to a Stripe Product: id → product.id, price → price amount in cents.
const products = [
  {
    id: "postcard_wasserhahn_01",
    name: "Wasserhahn No. 7",
    description: "Postcard, 10 × 15 cm",
    price: 1200, // cents
    currency: "EUR",
    imageUrl: null,
  },
  {
    id: "postcard_wasserhahn_02",
    name: "Wasserhahn No. 23",
    description: "Postcard, 10 × 15 cm",
    price: 1200,
    currency: "EUR",
    imageUrl: null,
  },
  {
    id: "postcard_wasserhahn_03",
    name: "Wasserhahn No. 41",
    description: "Postcard, 10 × 15 cm",
    price: 1200,
    currency: "EUR",
    imageUrl: null,
  },
  {
    id: "postcard_wasserhahn_04",
    name: "Wasserhahn No. 58",
    description: "Postcard, 10 × 15 cm",
    price: 1200,
    currency: "EUR",
    imageUrl: null,
  },
  {
    id: "postcard_wasserhahn_05",
    name: "Wasserhahn No. 72",
    description: "Postcard, 10 × 15 cm",
    price: 1200,
    currency: "EUR",
    imageUrl: null,
  },
  {
    id: "postcard_wasserhahn_06",
    name: "Wasserhahn No. 89",
    description: "Postcard, 10 × 15 cm",
    price: 1200,
    currency: "EUR",
    imageUrl: null,
  },
];

function formatPrice(amount, currency) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: currency,
  }).format(amount / 100);
}

function createProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";

  const imageContainer = document.createElement("div");
  imageContainer.className = "product-image";

  if (product.imageUrl) {
    const img = document.createElement("img");
    img.alt = product.name;
    img.loading = "lazy";
    img.addEventListener("load", () => img.classList.add("loaded"));
    img.src = product.imageUrl;
    imageContainer.appendChild(img);
  } else {
    imageContainer.classList.add("placeholder");
    imageContainer.textContent = "No image";
  }

  const info = document.createElement("div");
  info.className = "product-info";

  const name = document.createElement("p");
  name.className = "product-name";
  name.textContent = product.name;

  const description = document.createElement("p");
  description.className = "product-description";
  description.textContent = product.description;

  info.appendChild(name);
  info.appendChild(description);

  const footer = document.createElement("div");
  footer.className = "product-footer";

  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = formatPrice(product.price, product.currency);

  const button = document.createElement("button");
  button.className = "product-order-btn";
  button.textContent = "Order";
  button.dataset.productId = product.id;
  // TODO: wire up to Stripe Checkout
  button.addEventListener("click", () => {
    console.log("Order clicked for:", product.id);
  });

  footer.appendChild(price);
  footer.appendChild(button);

  card.appendChild(imageContainer);
  card.appendChild(info);
  card.appendChild(footer);

  return card;
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const fragment = document.createDocumentFragment();
  products.forEach((product) => {
    fragment.appendChild(createProductCard(product));
  });
  grid.appendChild(fragment);
}

renderProducts();
