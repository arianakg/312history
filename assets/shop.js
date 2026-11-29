/* 312 History Christmas tee — shop checkout.
 *
 * SIMPLEST SETUP: two Stripe Payment Links (one per version), not eight.
 * Size and pickup/shipping are required custom fields on the Stripe checkout
 * page. This page also sends a client_reference_id so the same choices show
 * up on the Stripe payment (example: 312tee_diy_M_pickup).
 *
 * Until the two PLACEHOLDER values below are replaced with real
 * https://buy.stripe.com/... URLs, the Buy button stays disabled
 * and says "Coming soon".
 *
 * What to create in Stripe (Dashboard → Payment Links):
 *
 * 1) Payment Link A — DIY Kit
 *    Product name: 312 Christmas Tee — DIY Kit
 *    Description: White tee with the black Chicago room drawing, plus
 *    colored iron-on stickers to place yourself. Slogan: "Everyone's
 *    already in Chicago. Only you are missing." 312★  Limited run of 50.
 *    Price: $30 USD, one-time
 *    After you create it, paste the URL into STRIPE_LINKS.diy below.
 *
 * 2) Payment Link B — Ready-made
 *    Product name: 312 Christmas Tee — Ready-made
 *    Description: White tee with the full color Chicago Christmas design
 *    already applied. Slogan: "Everyone's already in Chicago. Only you
 *    are missing." 312★  Limited run of 50.
 *    Price: $40 USD, one-time
 *    Paste the URL into STRIPE_LINKS.ready below.
 *
 * On BOTH links, add these required custom fields:
 *    • Size — dropdown, required: S, M, L, XL
 *    • How you'll get it — dropdown, required:
 *        "Pickup in Chicago" and "Ship in the US"
 *
 * Shipping (cost still TBD):
 *    You can later add shipping rates on each Payment Link
 *    (for example a USPS rate, plus a $0 "Chicago pickup" rate).
 *    Until rates are added, the shirt price is all Stripe will charge;
 *    follow up with the buyer if they chose shipping.
 *
 * Also recommended in each Payment Link:
 *    • Collect a billing address and enable automatic tax (Illinois sales tax)
 *    • Collect a shipping address (needed if you add shipping rates)
 *    • After-payment message: "Thank you! We'll email you about pickup
 *      or shipping. Questions: Instagram @312history"
 *
 * Do not put your Stripe secret key on this site. Payment Links are public URLs.
 */
const STRIPE_LINKS = {
  diy: "PLACEHOLDER_STRIPE_LINK_DIY_KIT",
  ready: "PLACEHOLDER_STRIPE_LINK_READY_MADE"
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

function configured(){
  return IS_LINK(STRIPE_LINKS.diy) && IS_LINK(STRIPE_LINKS.ready);
}

function sync(){
  const variant = selected("variant") || "diy";
  const size = selected("size");
  const ship = selected("fulfillment");
  const price = variant === "ready" ? 40 : 30;
  priceEl.innerHTML = `$${price}<span>USD</span>`;

  if (ship === "ship"){
    shipNote.textContent = "Shipping calculated at checkout.";
  } else if (ship === "pickup"){
    shipNote.textContent = "Pickup in Chicago is free. We'll message you to set a time and place.";
  } else {
    shipNote.textContent = "";
  }

  const ready = configured();
  if (!ready){
    buyBtn.disabled = true;
    buyBtn.textContent = "Coming soon";
    buyNote.textContent = "Card checkout will open here once payment is set up. For now, you can still message @312history on Instagram.";
    return;
  }
  if (!size || !ship){
    buyBtn.disabled = true;
    buyBtn.textContent = "Buy with card ★";
    buyNote.textContent = "Pick a size and how you'll get the tee, then you can pay by card.";
    return;
  }
  buyBtn.disabled = false;
  buyBtn.textContent = "Buy with card ★";
  buyNote.textContent = "You'll pay by card on Stripe. You'll confirm size and pickup or shipping on the next page.";
}

buyBtn.addEventListener("click", () => {
  if (buyBtn.disabled) return;
  const variant = selected("variant") || "diy";
  const size = selected("size");
  const ship = selected("fulfillment");
  const base = STRIPE_LINKS[variant];
  if (!IS_LINK(base) || !size || !ship) return;
  const url = new URL(base);
  url.searchParams.set("client_reference_id", `312tee_${variant}_${size}_${ship}`);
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
