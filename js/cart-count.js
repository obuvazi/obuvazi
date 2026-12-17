export function getCartItemCount(cart) {
  return Object.values(cart || {}).filter((item) => {
    const quantity = Number(item?.quantity ?? item?.qty);
    return Number.isFinite(quantity) && quantity > 0;
  }).length;
}
