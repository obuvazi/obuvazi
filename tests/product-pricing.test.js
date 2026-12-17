import test from "node:test";
import assert from "node:assert/strict";
import { getOriginalPrice, parseOptionalOriginalPrice } from "../js/product-pricing.js";

test("original price is shown only when it exceeds the selling price", () => {
  assert.equal(getOriginalPrice(80000, 100000), 100000);
  assert.equal(getOriginalPrice(80000, 80000), null);
  assert.equal(getOriginalPrice(80000, 70000), null);
  assert.equal(getOriginalPrice(80000, null), null);
});

test("optional original price accepts blank input and validates entered values", () => {
  assert.equal(parseOptionalOriginalPrice("", 80000), null);
  assert.equal(parseOptionalOriginalPrice("100000", 80000), 100000);
  assert.throws(
    () => parseOptionalOriginalPrice("80000", 80000),
    /greater than the selling price/
  );
  assert.throws(
    () => parseOptionalOriginalPrice("not-a-price", 80000),
    /greater than the selling price/
  );
});
