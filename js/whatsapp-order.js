export const WHATSAPP_NUMBER = "256786454809";

const money = value => `UGX ${Math.round(value).toLocaleString("en-UG")}`;

export function buildOrderMessage({
  products,
  name,
  address,
  area = "",
  notes = "",
  deliveryZone,
  deliveryFee
}) {
  if (!deliveryZone || !Number.isSafeInteger(deliveryFee) || deliveryFee < 0) {
    throw new RangeError("A valid delivery zone and fee are required.");
  }

  const subtotal = products.reduce(
    (total, product) => total + product.price * product.quantity,
    0
  );
  const lines = [
    "Hello Obuvazi, I would like to enquire about this order:",
    "",
    ...products.map(product =>
      `• ${product.name} × ${product.quantity} — ${money(product.price * product.quantity)}`
    ),
    "",
    `Estimated subtotal: ${money(subtotal)}`,
    `Delivery fee (${deliveryZone}, per order): ${money(deliveryFee)}`,
    `Estimated total including delivery: ${money(subtotal + deliveryFee)}`,
    `Name: ${name}`,
    `Delivery location: ${address}`
  ];

  if (area) lines.push(`Area/town: ${area}`);
  if (notes) lines.push(`Delivery instructions: ${notes}`);
  lines.push("", "Please confirm availability, final price, delivery, and payment. I understand this enquiry is not confirmed until your team replies.");
  return lines.join("\n");
}

export function buildWhatsAppUrl(message, whatsappNumber = WHATSAPP_NUMBER) {
  const digits = String(whatsappNumber).replace(/\D/g, "");
  if (!/^\d{7,15}$/.test(digits)) {
    throw new RangeError("A valid WhatsApp phone number is required.");
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
