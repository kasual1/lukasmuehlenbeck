function formatPrice(amount, currency) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: currency,
  }).format(amount / 100);
}

function createProductCard(product) {
  const link = document.createElement("a");
  link.className = "product-card-link";
  link.href = `/shop/product.html?id=${encodeURIComponent(product.id)}`;

  const card = document.createElement("article");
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
  price.textContent = formatPrice(product.amount, product.currency);

  footer.appendChild(price);

  card.appendChild(imageContainer);
  card.appendChild(info);
  card.appendChild(footer);

  link.appendChild(card);

  return link;
}

function renderGrid(grid, products) {
  grid.innerHTML = "";
  const fragment = document.createDocumentFragment();
  products.forEach((product) => {
    fragment.appendChild(createProductCard(product));
  });
  grid.appendChild(fragment);
}

async function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const cached = sessionStorage.getItem("shop-products");
  if (cached) {
    try {
      renderGrid(grid, JSON.parse(cached));
    } catch { /* fall through to fetch */ }
  }

  if (!cached) {
    const loading = document.createElement("p");
    loading.id = "loading";
    loading.textContent = "Loading...";
    grid.appendChild(loading);
  }

  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("Failed to load products");

    const products = await response.json();
    sessionStorage.setItem("shop-products", JSON.stringify(products));
    renderGrid(grid, products);
  } catch {
    if (!cached) {
      grid.innerHTML = "";
      const error = document.createElement("p");
      error.id = "loading";
      error.textContent = "Could not load products. Please try again later.";
      grid.appendChild(error);
    }
  }
}

renderProducts();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/shop/sw.js");
}
