/* 312 History Christmas tee — shop checkout.
 *
 * Ready-made and DIY Kit use one Stripe Payment Link at $34.99
 * (STRIPE_LINK_MAIN). The Line-art tee uses a separate Payment Link
 * at $24.99 (STRIPE_LINK_LINEART). Paste the live Line-art URL when
 * it is ready; until then the Buy button stays on "Coming soon" for
 * that version only.
 *
 * Version, size, and delivery are confirmed again as required fields
 * on the Stripe checkout page. This page also sends a
 * client_reference_id so the same choices show up on the Stripe
 * payment (example: 312tee_ready_M_pickup, 312tee_lineart_M_pickup).
 * The id may contain only letters, numbers, underscore, and hyphen.
 *
 * Do not put your Stripe secret key on this site. Payment Links are public URLs.
 */
const STRIPE_LINK_MAIN = "https://buy.stripe.com/6oU4gA74B0mFdgP34q18c00";
const STRIPE_LINK_LINEART = "PLACEHOLDER_LINEART_LINK";

const PRICES = {
  ready: "34.99",
  diy: "34.99",
  lineart: "24.99"
};

const VARIANT_GALLERY = {
  ready: {
    src: "img/shop/finished-tee.jpg",
    cap: "Preview — not a photo of a printed shirt",
    alt: "Preview of the ready-made 312 Christmas tee, with a cozy Chicago room in color"
  },
  diy: {
    src: "img/shop/kit.jpg",
    cap: "Real kit photo — tee and iron-on stickers",
    alt: "Real photo of the DIY kit: a white tee with the black room drawing and sheets of colored iron-on stickers"
  },
  lineart: {
    src: "img/shop/lineart-tee.jpg",
    cap: "Preview — line-art tee, no stickers",
    alt: "Preview of the line-art 312 Christmas tee: a white tee with only the black room drawing, no stickers"
  }
};

const IS_LINK = (u) => /^https:\/\/(buy\.stripe\.com|checkout\.stripe\.com)\//.test(u || "");

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

const buyBtn = $("#shopBuy");
const buyNote = $("#shopBuyNote");
const priceEl = $("#shopPrice");
const shipNote = $("#shopShipNote");

function selected(name){
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : "";
}

function priceFor(variant){
  return PRICES[variant] || PRICES.ready;
}

function stripeLinkFor(variant){
  return variant === "lineart" ? STRIPE_LINK_LINEART : STRIPE_LINK_MAIN;
}

function referenceId(){
  const parts = ["312tee"];
  const variant = selected("variant");
  const size = selected("size");
  const ship = selected("fulfillment");
  if (variant) parts.push(variant);
  if (size) parts.push(size);
  if (ship) parts.push(ship);
  const id = parts.join("_");
  if (!/^[A-Za-z0-9_-]+$/.test(id)) return "312tee";
  return id;
}

function configured(){
  return IS_LINK(stripeLinkFor(selected("variant")));
}

function showVariantPhoto(variant){
  const data = VARIANT_GALLERY[variant];
  const mainImg = $("#shopMainImg");
  const mainCap = $("#shopCap");
  if (!data || !mainImg) return;
  mainImg.src = data.src;
  mainImg.alt = data.alt;
  if (mainCap) mainCap.textContent = data.cap;
  $$(".shop-thumbs button").forEach(btn => {
    const img = btn.querySelector("img");
    const src = (img && (img.dataset.full || img.src)) || "";
    const match = src.endsWith(data.src) || src.indexOf("/" + data.src) !== -1 || (img && img.getAttribute("src") === data.src);
    if (match) btn.setAttribute("aria-current", "true");
    else btn.removeAttribute("aria-current");
  });
}

function sync(){
  const variant = selected("variant");
  const ship = selected("fulfillment");
  const price = priceFor(variant);
  if (priceEl) priceEl.innerHTML = `$${price}<span>USD</span>`;

  if (ship === "ship"){
    shipNote.textContent = "Shipping in the US is $5.99.";
  } else if (ship === "pickup"){
    shipNote.textContent = "Pickup in Chicago is free. We'll message you to set a time and place.";
  } else {
    shipNote.textContent = "";
  }

  if (variant !== sync.lastVariant){
    showVariantPhoto(variant);
    sync.lastVariant = variant;
  }

  if (!configured()){
    buyBtn.disabled = true;
    buyBtn.textContent = "Coming soon";
    buyNote.textContent = "Card checkout will open here once payment is set up. For now, you can still message @312history on Instagram.";
    return;
  }
  buyBtn.disabled = false;
  buyBtn.textContent = `Buy now — $${price}`;
  if (variant === "lineart"){
    buyNote.textContent = "You'll pick your size and delivery again at checkout.";
  } else {
    buyNote.textContent = "You'll pick your version, size and delivery again at checkout.";
  }
}

buyBtn.addEventListener("click", () => {
  if (buyBtn.disabled) return;
  if (!configured()) return;
  const url = new URL(stripeLinkFor(selected("variant")));
  url.searchParams.set("client_reference_id", referenceId());
  window.location.href = url.toString();
});

["variant","size","fulfillment"].forEach(name => {
  $$(`input[name="${name}"]`).forEach(el => el.addEventListener("change", sync));
});

/* Gallery */
const mainImg = $("#shopMainImg");
const mainCap = $("#shopCap");
$$(".shop-thumbs button").forEach(btn => {
  btn.addEventListener("click", () => {
    const img = btn.querySelector("img");
    if (!img || !mainImg) return;
    mainImg.src = img.dataset.full || img.src;
    mainImg.alt = img.alt;
    mainCap.textContent = btn.dataset.cap || "";
    $$(".shop-thumbs button").forEach(b => b.removeAttribute("aria-current"));
    btn.setAttribute("aria-current", "true");
  });
});

sync();
