const productRoot = document.querySelector("#products");
const searchInput = document.querySelector("#search");
const cart = new Map();
let products = [];
let activeFilter = "all";

document.querySelector("#year").textContent = new Date().getFullYear();

const heroArt = document.querySelector("#hero-art");
const heroLogo = document.querySelector("#hero-logo");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduceMotion && heroLogo) heroLogo.src = "assets/karpeinmc-original.jpg";
if (heroArt && !reduceMotion) {
  heroArt.addEventListener("pointermove", (event) => {
    const bounds = heroArt.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    heroArt.style.setProperty("--tilt-x", `${-y * 4}deg`);
    heroArt.style.setProperty("--tilt-y", `${x * 5}deg`);
  });
  heroArt.addEventListener("pointerleave", () => {
    heroArt.style.setProperty("--tilt-x", "0deg");
    heroArt.style.setProperty("--tilt-y", "0deg");
  });
}

fetch("config.json").then((response) => response.json()).then((config) => {
  const addresses = [];
  if (config.javaAddress) addresses.push(`Java: ${config.javaAddress}${config.javaPort && config.javaPort !== "25565" ? `:${config.javaPort}` : ""}`);
  if (config.bedrockAddress) addresses.push(`Bedrock: ${config.bedrockAddress}${config.bedrockPort ? `:${config.bedrockPort}` : ""}`);
  const status = document.querySelector("#server-status");
  const copy = document.querySelector("#copy-ip");
  if (addresses.length) {
    status.textContent = `${addresses.join("  ·  ")} / عناوين السيرفر جاهزة`;
    copy.disabled = false;
    copy.textContent = "Copy Java IP / نسخ عنوان جافا";
    copy.addEventListener("click", async () => {
      const java = config.javaAddress ? `${config.javaAddress}${config.javaPort && config.javaPort !== "25565" ? `:${config.javaPort}` : ""}` : "";
      if (!java) return;
      try { await navigator.clipboard.writeText(java); copy.textContent = "Copied / تم النسخ"; }
      catch { copy.textContent = java; }
      setTimeout(() => { copy.textContent = "Copy Java IP / نسخ عنوان جافا"; }, 1600);
    });
  }
  if (config.discordInvite) {
    const link = document.querySelector("#discord-link");
    link.href = config.discordInvite;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.removeAttribute("aria-disabled");
    link.textContent = "Join the Discord / انضم إلى ديسكورد ↗";
  }
}).catch(() => {});

function money(amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = products.filter((product) =>
    (activeFilter === "all" || product.type === activeFilter || !product.type && activeFilter === "rank") &&
    `${product.name} ${product.description} ${product.tag}`.toLowerCase().includes(query));

  productRoot.innerHTML = visible.length ? visible.map((product, index) => `
    <article class="product-card ${product.featured ? "featured" : ""}" style="--delay:${index * 70}ms">
      <div class="product-top"><span class="product-tag">${product.tag}</span><span class="product-number">RANK ${product.rank}</span></div>
      <div class="rank-art rank-${product.id}" aria-hidden="true"><span class="rank-halo"></span><span class="rank-glyph">${product.name.slice(0, 1)}</span><span class="rank-spark spark-one">✦</span><span class="rank-spark spark-two">✧</span></div>
      <div class="product-info"><div class="product-name-row"><h3>${product.name}</h3><strong>${money(product.price)}</strong></div><p>${product.description}</p><button class="add-button" data-add="${product.id}">Add to cart / أضف للسلة <span>+</span></button></div>
    </article>`).join("") : `<div class="empty-state">No ranks found / لم يتم العثور على رتب</div>`;
}

function renderCart() {
  const entries = [...cart.entries()].map(([id, quantity]) => ({ product: products.find((item) => item.id === id), quantity }));
  const count = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const total = entries.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  document.querySelector("#cart-count").textContent = count;
  document.querySelector("#cart-total").textContent = money(total);
  document.querySelector("#cart-items").innerHTML = entries.length ? entries.map(({ product, quantity }) => `
    <div class="cart-item"><div class="mini-rank">${product.name.slice(0, 1)}</div><div class="cart-item-copy"><strong>${product.name}</strong><span>${money(product.price)} × ${quantity}</span></div><div class="quantity"><button data-qty="${product.id}" data-step="-1" aria-label="Remove one ${product.name}">−</button><span>${quantity}</span><button data-qty="${product.id}" data-step="1" aria-label="Add one ${product.name}">+</button></div></div>`).join("") : `<div class="cart-empty"><span>◌</span><strong>Your cart is empty / السلة فارغة</strong><p>Pick a rank to get started.<br>اختر رتبة للبدء.</p></div>`;
}

productRoot.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = button.dataset.add;
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  button.classList.add("added");
  button.querySelector("span").textContent = "✓";
  setTimeout(() => { button.classList.remove("added"); button.querySelector("span").textContent = "+"; }, 850);
});

document.querySelector("#cart-items").addEventListener("click", (event) => {
  const button = event.target.closest("[data-qty]");
  if (!button) return;
  const next = (cart.get(button.dataset.qty) || 0) + Number(button.dataset.step);
  if (next > 0) cart.set(button.dataset.qty, next); else cart.delete(button.dataset.qty);
  renderCart();
});

function setDrawer(open) {
  const drawer = document.querySelector("#cart-drawer");
  const backdrop = document.querySelector("#backdrop");
  drawer.classList.toggle("open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  backdrop.hidden = !open;
  document.body.classList.toggle("drawer-open", open);
}

document.querySelector("#cart-open").addEventListener("click", () => setDrawer(true));
document.querySelector("#cart-close").addEventListener("click", () => setDrawer(false));
document.querySelector("#backdrop").addEventListener("click", () => setDrawer(false));
document.addEventListener("keydown", (event) => { if (event.key === "Escape") setDrawer(false); });
document.querySelector("#checkout").addEventListener("click", () => {
  window.alert("Checkout is not connected yet. PayPal and crypto checkout will be enabled after secure payment setup. / الدفع غير مربوط بعد. سيتم تفعيل PayPal والعملات الرقمية بعد إعداد بوابة دفع آمنة.");
});

document.querySelectorAll(".filter").forEach((button) => button.addEventListener("click", () => {
  document.querySelector(".filter.active")?.classList.remove("active");
  button.classList.add("active");
  activeFilter = button.dataset.filter;
  renderProducts();
}));
searchInput.addEventListener("input", renderProducts);

fetch("products.json")
  .then((response) => { if (!response.ok) throw new Error("catalog unavailable"); return response.json(); })
  .then((catalog) => { products = catalog; renderProducts(); renderCart(); })
  .catch(() => { productRoot.innerHTML = `<div class="empty-state">Store catalog could not load. Run the website through a web server. / تعذر تحميل المتجر. شغّل الموقع عبر خادم ويب.</div>`; });
