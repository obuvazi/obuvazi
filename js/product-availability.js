const statuses = new Set(["available", "few", "out_of_stock"]);

export function getProductAvailability(product) {
  const status = product?.availability;

  if (statuses.has(status)) {
    return status;
  }

  const legacyStock = product?.stock;
  if (legacyStock === undefined || legacyStock === null || legacyStock === "") {
    return "available";
  }

  const stock = Number(legacyStock);
  if (!Number.isFinite(stock)) {
    return "available";
  }
  if (stock <= 0) {
    return "out_of_stock";
  }
  return stock <= 5 ? "few" : "available";
}

export function isProductAvailable(product) {
  return getProductAvailability(product) !== "out_of_stock";
}

export function getAvailabilityLabel(product) {
  switch (getProductAvailability(product)) {
    case "few":
      return "Few left";
    case "out_of_stock":
      return "Out of stock";
    default:
      return "Available";
  }
}
