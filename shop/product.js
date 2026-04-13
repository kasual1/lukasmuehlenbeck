function formatPrice(amount, currency) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: currency,
  }).format(amount / 100);
}

function getProductIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

function renderError(root, message) {
  root.innerHTML = "";
  const error = document.createElement("p");
  error.className = "error-state";
  error.textContent = message;
  root.appendChild(error);
}

async function handleOrder(priceId, button) {
  button.disabled = true;
  button.textContent = "...";

  try {
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceId }),
    });

    if (!response.ok) throw new Error("Checkout failed");

    const { url } = await response.json();
    window.location.href = url;
  } catch {
    button.disabled = false;
    button.textContent = "Buy";
  }
}

function createDetail(product) {
  const wrapper = document.createElement("article");
  wrapper.className = "product-detail";

  const imageContainer = document.createElement("div");
  imageContainer.className = "product-detail-image";

  if (product.imageUrl) {
    const img = document.createElement("img");
    img.src = product.imageUrl;
    img.alt = product.name;
    img.loading = "eager";
    imageContainer.appendChild(img);
  } else {
    imageContainer.classList.add("placeholder");
    imageContainer.textContent = "No image";
  }

  const content = document.createElement("div");

  const title = document.createElement("h2");
  title.className = "product-detail-title";
  title.textContent = product.name;

  const price = document.createElement("p");
  price.className = "product-detail-price";
  price.textContent = formatPrice(product.amount, product.currency);

  const description = document.createElement("p");
  description.className = "product-detail-description";
  description.textContent = product.description || "No description available.";

  const buyButton = document.createElement("button");
  buyButton.className = "product-detail-buy";
  buyButton.textContent = "Jetzt kaufen";
  buyButton.addEventListener("click", () => handleOrder(product.priceId, buyButton));

  content.appendChild(title);
  content.appendChild(price);
  content.appendChild(description);
  content.appendChild(buyButton);

  wrapper.appendChild(imageContainer);
  wrapper.appendChild(content);

  return wrapper;
}

function renderDetailFromProducts(root, products, productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) {
    renderError(root, "Product not found.");
    return false;
  }
  root.innerHTML = "";
  root.appendChild(createDetail(product));
  return true;
}

async function renderProductDetail() {
  const root = document.getElementById("productDetail");
  if (!root) return;

  const productId = getProductIdFromUrl();
  if (!productId) {
    renderError(root, "Product ID is missing.");
    return;
  }

  const cached = sessionStorage.getItem("shop-products");
  let renderedFromCache = false;
  if (cached) {
    try {
      renderedFromCache = renderDetailFromProducts(root, JSON.parse(cached), productId);
    } catch { /* fall through to fetch */ }
  }

  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("Failed to load products");

    const products = await response.json();
    sessionStorage.setItem("shop-products", JSON.stringify(products));
    renderDetailFromProducts(root, products, productId);
  } catch {
    if (!renderedFromCache) {
      renderError(root, "Could not load product details. Please try again later.");
    }
  }
}

renderProductDetail();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/shop/sw.js");
}
