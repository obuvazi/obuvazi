import test from "node:test";
import assert from "node:assert/strict";
import { isCartProductPresent, updateCartToggleButton } from "../js/cart-toggle.js";

test("cart toggle recognizes current and legacy cart quantities", () => {
  const cart = {
    coat: { quantity: 2 },
    shoes: { qty: "1" },
    empty: { quantity: 0 },
    invalid: { quantity: "unknown" }
  };

  assert.equal(isCartProductPresent(cart, "coat"), true);
  assert.equal(isCartProductPresent(cart, "shoes"), true);
  assert.equal(isCartProductPresent(cart, "empty"), false);
  assert.equal(isCartProductPresent(cart, "invalid"), false);
  assert.equal(isCartProductPresent(cart, "missing"), false);
  assert.equal(isCartProductPresent(null, "coat"), false);
});

test("cart toggle labels an existing cart item as In cart", () => {
  const classes = new Set();
  const attributes = new Map();
  const button = {
    classList: {
      contains: () => false,
      toggle: (name, enabled) => enabled ? classes.add(name) : classes.delete(name)
    },
    setAttribute: (name, value) => attributes.set(name, value),
    innerHTML: ""
  };

  updateCartToggleButton(button, true, { productName: "Coat" });

  assert.match(button.innerHTML, /In cart/);
  assert.doesNotMatch(button.innerHTML, /Remove/i);
  assert.equal(attributes.get("aria-label"), "Remove Coat from cart");
});
