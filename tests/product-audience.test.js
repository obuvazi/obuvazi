import test from "node:test";
import assert from "node:assert/strict";
import { matchesAudienceFilter } from "../js/product-audience.js";

test("male and female filters include matching and unisex products", () => {
  assert.equal(matchesAudienceFilter({ audience: "male" }, "male"), true);
  assert.equal(matchesAudienceFilter({ audience: "unisex" }, "male"), true);
  assert.equal(matchesAudienceFilter({ audience: "female" }, "male"), false);
  assert.equal(matchesAudienceFilter({ audience: "female" }, "female"), true);
  assert.equal(matchesAudienceFilter({ audience: "unisex" }, "female"), true);
});

test("featured filter follows the existing featured flag", () => {
  assert.equal(matchesAudienceFilter({ featured: true }, "featured"), true);
  assert.equal(matchesAudienceFilter({ featured: false }, "featured"), false);
});

test("All includes products without an audience", () => {
  assert.equal(matchesAudienceFilter({}, "all"), true);
  assert.equal(matchesAudienceFilter({}, "male"), false);
});
