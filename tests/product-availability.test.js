import test from "node:test";
import assert from "node:assert/strict";
import {
  getAvailabilityLabel,
  getProductAvailability,
  isProductAvailable
} from "../js/product-availability.js";
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  WHATSAPP_NUMBER
} from "../js/whatsapp-order.js";

test("explicit manual availability takes precedence over legacy stock", () => {
  assert.equal(getProductAvailability({ availability: "few", stock: 100 }), "few");
  assert.equal(getProductAvailability({ availability: "out_of_stock", stock: 10 }), "out_of_stock");
});

test("legacy stock is used only when explicit availability is missing", () => {
  assert.equal(getProductAvailability({ stock: 0 }), "out_of_stock");
  assert.equal(getProductAvailability({ stock: 3 }), "few");
  assert.equal(getProductAvailability({ stock: 8 }), "available");
});

test("missing or invalid availability defaults available without a stock value", () => {
  assert.equal(getProductAvailability({}), "available");
  assert.equal(getProductAvailability({ availability: "unknown" }), "available");
  assert.equal(getProductAvailability({ stock: "unknown" }), "available");
});

test("out of stock is unavailable and labels expose no numeric counts", () => {
  assert.equal(isProductAvailable({ availability: "out_of_stock" }), false);
  assert.equal(isProductAvailable({ availability: "few" }), true);
  assert.equal(getAvailabilityLabel({ stock: 2 }), "Few left");
  assert.equal(getAvailabilityLabel({ stock: 0 }), "Out of stock");
});

test("WhatsApp handoff uses the configured contact and encodes a reviewable estimate", () => {
  const message = buildOrderMessage({
    products: [{ name: "Leather bag", quantity: 2, price: 25000 }],
    name: "Amina",
    address: "Kampala & Entebbe",
    area: "Central",
    notes: "Call on arrival",
    deliveryZone: "Within Kampala",
    deliveryFee: 5000
  });
  const url = new URL(buildWhatsAppUrl(message));

  assert.equal(url.hostname, "wa.me");
  assert.equal(url.pathname, `/${WHATSAPP_NUMBER}`);
  assert.match(url.searchParams.get("text"), /Estimated subtotal: UGX 50,000/);
  assert.match(url.searchParams.get("text"), /Delivery fee \(Within Kampala, per order\): UGX 5,000/);
  assert.match(url.searchParams.get("text"), /Estimated total including delivery: UGX 55,000/);
  assert.match(url.searchParams.get("text"), /Kampala & Entebbe/);
  assert.match(url.searchParams.get("text"), /not confirmed until your team replies/);
});

test("WhatsApp URLs use an edited contact number in international format", () => {
  const url = new URL(buildWhatsAppUrl("Hello Obuvazi", "+256 700 123 456"));
  assert.equal(url.pathname, "/256700123456");
  assert.equal(url.searchParams.get("text"), "Hello Obuvazi");
});
