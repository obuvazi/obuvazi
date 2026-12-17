export const DEFAULT_SITE_CONTACT = Object.freeze({
  email: "obuvazi@gmail.com",
  phone: "+256786454809",
  whatsapp: "+256786454809",
  social: Object.freeze({
    instagram: "",
    x: "",
    pinterest: "",
    tiktok: ""
  })
});

const SOCIAL_PROFILES = Object.freeze({
  instagram: {
    host: "www.instagram.com",
    allowedHosts: ["instagram.com", "www.instagram.com"],
    handlePrefix: ""
  },
  x: {
    host: "x.com",
    allowedHosts: ["x.com", "www.x.com", "twitter.com", "www.twitter.com"],
    handlePrefix: ""
  },
  pinterest: {
    host: "www.pinterest.com",
    allowedHosts: ["pinterest.com", "www.pinterest.com"],
    handlePrefix: ""
  },
  tiktok: {
    host: "www.tiktok.com",
    allowedHosts: ["tiktok.com", "www.tiktok.com"],
    handlePrefix: "@"
  }
});

function platformLabel(platform) {
  return platform === "x" ? "X" : `${platform[0].toUpperCase()}${platform.slice(1)}`;
}

function validatePhone(value, field) {
  const phone = String(value ?? "").trim();
  const digits = phone.replace(/\D/g, "");
  if (!/^\+?[\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
    throw new RangeError(`Enter a valid ${field} phone number.`);
  }
  return phone;
}

export function normalizeSocialProfileUrl(platform, value) {
  const profile = SOCIAL_PROFILES[platform];
  if (!profile) throw new RangeError("Choose a supported social platform.");
  const label = platformLabel(platform);

  const input = String(value ?? "").trim();
  if (!input) return "";

  if (input.startsWith("@")) {
    const handle = input.slice(1);
    if (!/^[a-zA-Z0-9._-]+$/.test(handle)) {
      throw new RangeError(`Enter a valid ${label} handle or profile URL.`);
    }
    return `https://${profile.host}/${profile.handlePrefix}${encodeURIComponent(handle)}`;
  }

  const candidate = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  let url;
  try {
    url = new URL(candidate);
  } catch {
    throw new RangeError(`Enter a valid ${label} profile URL or @handle.`);
  }

  if (
    !["http:", "https:"].includes(url.protocol) ||
    !profile.allowedHosts.includes(url.hostname.toLowerCase()) ||
    url.pathname === "/" ||
    url.username ||
    url.password
  ) {
    throw new RangeError(`Use a valid ${label} profile URL or @handle.`);
  }

  url.protocol = "https:";
  return url.href;
}

export function parseSiteContact(value) {
  if (value !== null && value !== undefined &&
      (typeof value !== "object" || Array.isArray(value))) {
    throw new TypeError("Contact settings must be an object.");
  }

  const source = value || {};
  const email = String(source.email ?? DEFAULT_SITE_CONTACT.email).trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new RangeError("Enter a valid contact email address.");
  }

  const social = source.social || {};
  if (typeof social !== "object" || Array.isArray(social)) {
    throw new TypeError("Social profile settings must be an object.");
  }

  return {
    email,
    phone: validatePhone(source.phone ?? DEFAULT_SITE_CONTACT.phone, "call"),
    whatsapp: validatePhone(
      source.whatsapp ?? DEFAULT_SITE_CONTACT.whatsapp,
      "WhatsApp"
    ),
    social: Object.fromEntries(
      Object.keys(SOCIAL_PROFILES).map(platform => [
        platform,
        normalizeSocialProfileUrl(
          platform,
          social[platform] ?? DEFAULT_SITE_CONTACT.social[platform]
        )
      ])
    )
  };
}
