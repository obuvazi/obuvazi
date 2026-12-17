export const DELIVERY_ZONES = Object.freeze([
  Object.freeze({ id: "kampala", label: "Within Kampala" }),
  Object.freeze({
    id: "central_region",
    label: "Within Central Region (excluding Kampala)"
  }),
  Object.freeze({ id: "other_uganda", label: "Other parts of Uganda" })
]);

export const DEFAULT_DELIVERY_RATES = Object.freeze({
  kampala: 5000,
  central_region: 7000,
  other_uganda: 10000
});

export function parseDeliveryRates(value) {
  if (value === null || value === undefined) {
    return { ...DEFAULT_DELIVERY_RATES };
  }
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError("Delivery rates must be an object.");
  }

  return DELIVERY_ZONES.reduce((rates, { id }) => {
    const rate = value[id];
    if (!Number.isSafeInteger(rate) || rate < 0) {
      throw new RangeError(`The ${id} delivery rate must be a whole number of zero or more.`);
    }
    rates[id] = rate;
    return rates;
  }, {});
}

export function getDeliveryFee(rates, zone) {
  if (!DELIVERY_ZONES.some(({ id }) => id === zone)) {
    throw new RangeError("Choose a valid delivery zone.");
  }
  return parseDeliveryRates(rates)[zone];
}
