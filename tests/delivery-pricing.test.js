import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_DELIVERY_RATES,
  getDeliveryFee,
  parseDeliveryRates
} from "../js/delivery-pricing.js";

test("missing delivery settings use the requested default rates", () => {
  assert.deepEqual(parseDeliveryRates(null), {
    kampala: 5000,
    central_region: 7000,
    other_uganda: 10000
  });
  assert.deepEqual(DEFAULT_DELIVERY_RATES, {
    kampala: 5000,
    central_region: 7000,
    other_uganda: 10000
  });
});

test("delivery fees select one rate per order and allow free delivery", () => {
  const rates = {
    kampala: 0,
    central_region: 7000,
    other_uganda: 10000
  };

  assert.equal(getDeliveryFee(rates, "kampala"), 0);
  assert.equal(getDeliveryFee(rates, "central_region"), 7000);
  assert.equal(getDeliveryFee(rates, "other_uganda"), 10000);
});

test("invalid delivery rates and zones are rejected", () => {
  assert.throws(() => parseDeliveryRates({ kampala: 5000 }), /central_region/);
  assert.throws(() => parseDeliveryRates({
    kampala: -1,
    central_region: 7000,
    other_uganda: 10000
  }), /whole number/);
  assert.throws(() => parseDeliveryRates({
    kampala: 5000.5,
    central_region: 7000,
    other_uganda: 10000
  }), /whole number/);
  assert.throws(() => getDeliveryFee(DEFAULT_DELIVERY_RATES, "unknown"), /valid delivery zone/);
});
