import test from "node:test";
import assert from "node:assert/strict";
import { getCartItemCount } from "../js/cart-count.js";

test("cart item count counts distinct products, not their quantities", () => {
  assert.equal(
    getCartItemCount({
      coat: { quantity: 4 },
      shoes: { quantity: 1 },
      legacy: { qty: 3 },
    }),
    3
  );
});

test("cart item count ignores entries with invalid or non-positive quantities", () => {
  assert.equal(
    getCartItemCount({
      valid: { quantity: "2" },
      zero: { quantity: 0 },
      negative: { quantity: -1 },
      missing: {},
      invalid: { quantity: "not-a-number" },
      legacy: { qty: "2" },
    }),
    2
  );
  assert.equal(getCartItemCount(null), 0);
});
