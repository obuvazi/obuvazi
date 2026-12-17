export function matchesAudienceFilter(product, filter) {
  if (filter === "all") return true;
  if (filter === "featured") return product.featured === true;
  if (filter !== "male" && filter !== "female") return false;

  const audience = String(product.audience || "").trim().toLowerCase();
  return audience === filter || audience === "unisex";
}
