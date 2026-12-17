export function isCartProductPresent(cart, productId) {
  const item = cart?.[String(productId)];
  const quantity = Number(item?.quantity ?? item?.qty);
  return Number.isFinite(quantity) && quantity > 0;
}

export function updateCartToggleButton(
  button,
  inCart,
  { compact = false, productName = "product", iconSpacing = "" } = {}
) {
  const label = inCart
    ? "In cart"
    : compact
      ? "Cart"
      : "ADD TO CART";
  const action = inCart
    ? `Remove ${productName} from cart`
    : `Add ${productName} to cart`;

  button.innerHTML = `<i class="bi ${inCart ? "bi-cart-check-fill" : "bi-cart-plus"} ${iconSpacing}" aria-hidden="true"></i><span>${label}</span>`;
  button.setAttribute("aria-label", action);
  button.setAttribute("aria-pressed", String(inCart));
  button.classList.toggle("bg-blue-800", !inCart);
  button.classList.toggle("hover:bg-blue-900", !inCart);
  button.classList.toggle("bg-emerald-700", inCart);
  button.classList.toggle("hover:bg-emerald-800", inCart);
}
