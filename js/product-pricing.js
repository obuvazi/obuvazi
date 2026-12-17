export function getOriginalPrice(sellingPriceValue, originalPriceValue) {
  const sellingPrice = Number(sellingPriceValue);
  const originalPrice = Number(originalPriceValue);

  if (
    !Number.isFinite(sellingPrice) ||
    sellingPrice < 0 ||
    !Number.isFinite(originalPrice) ||
    originalPrice <= sellingPrice
  ) {
    return null;
  }

  return originalPrice;
}

export function parseOptionalOriginalPrice(rawValue, sellingPriceValue) {
  const value = String(rawValue ?? "").trim();
  if (!value) return null;

  const originalPrice = Number(value);
  if (getOriginalPrice(sellingPriceValue, originalPrice) === null) {
    throw new Error("Original price must be greater than the selling price.");
  }

  return originalPrice;
}
