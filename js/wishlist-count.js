export function updateWishlistCountBadges(value) {
  const count = Math.max(0, Math.floor(Number(value) || 0));
  const badgeText = count > 99 ? "99+" : String(count);

  document.querySelectorAll("[data-wishlist-count]").forEach((badge) => {
    badge.textContent = badgeText;
    badge.classList.toggle("hidden", count === 0);
  });

  document.querySelectorAll("[data-wishlist-link]").forEach((link) => {
    link.setAttribute(
      "aria-label",
      count
        ? `Wishlist, ${count} item${count === 1 ? "" : "s"}`
        : "Wishlist"
    );
  });
}
