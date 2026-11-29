/* 312 History Christmas tee — shop checkout.
 *
 * One Stripe Payment Link at $34.99 for both versions (DIY Kit and Ready-made).
 * Version, size, and delivery are confirmed again as required fields on the
 * Stripe checkout page. This page also sends a client_reference_id so the
 * same choices show up on the Stripe payment (example: 312tee_diy_M_pickup).
 * The id may contain only letters, numbers, underscore, and hyphen.
 *
 * Do not put your Stripe secret key on this site. Payment Links are public URLs.
 */
const STRIPE_LINK = "https://buy.stripe.com/6oU4gA74B0mFdgP34q18c00";
const PRICE = "34.99";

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
  return IS_LINK(STRIPE_LINK);
}

function sync(){
  const ship = selected("fulfillment");
  if (priceEl) priceEl.innerHTML = `$${PRICE}<span>USD</span>`;

  if (ship === "ship"){
    shipNote.textContent = "Shipping in the US is $5.99.";
  } else if (ship === "pickup"){
    shipNote.textContent = "Pickup in Chicago is free. We'll message you to set a time and place.";
  } else {
    shipNote.textContent = "";
  }

  if (!configured()){
    buyBtn.disabled = true;
    buyBtn.textContent = "Coming soon";
    buyNote.textContent = "Card checkout will open here once payment is set up. For now, you can still message @312history on Instagram.";
    return;
  }
  buyBtn.disabled = false;
  buyBtn.textContent = `Buy now — $${PRICE}`;
  buyNote.textContent = "You'll pick your version, size and delivery again at checkout.";
}

buyBtn.addEventListener("click", () => {
  if (buyBtn.disabled) return;
  if (!configured()) return;
  const url = new URL(STRIPE_LINK);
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
