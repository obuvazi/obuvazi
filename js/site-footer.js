import { DEFAULT_SITE_CONTACT } from "./site-contact.js";
import { loadSiteContactSettings } from "./site-contact-settings.js";

const socialPlatforms = [
  ["instagram", "Instagram", "bi-instagram"],
  ["x", "X", "bi-twitter-x"],
  ["pinterest", "Pinterest", "bi-pinterest"],
  ["tiktok", "TikTok", "bi-tiktok"]
];

function createIcon(className) {
  const icon = document.createElement("i");
  icon.className = `bi ${className}`;
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

function createLink({ href, icon, label, external = false }) {
  const link = document.createElement("a");
  link.href = href;
  link.className = "focus-ring inline-flex items-center gap-2 text-sm text-blue-200 hover:text-white";
  link.append(createIcon(icon), document.createTextNode(label));
  if (external) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

function footerContainer(footer) {
  return Array.from(footer.children).find(element =>
    element.matches(".mx-auto.max-w-7xl, .mx-auto.max-w-5xl") &&
    !element.matches('[aria-label="Footer links"]')
  ) || footer;
}

function footerCopyright(footer) {
  const standardCopyright = footer.querySelector("#copyrightYear, [data-footer-year]");
  if (standardCopyright) return standardCopyright;

  const year = footer.querySelector("#year");
  return year?.parentElement !== footer ? year : null;
}

function insertBeforeFooterCopyright(footer, container, element) {
  let insertionPoint = footerCopyright(footer);
  while (insertionPoint && insertionPoint.parentElement !== container) {
    insertionPoint = insertionPoint.parentElement;
  }
  if (insertionPoint?.parentElement === container) {
    container.insertBefore(element, insertionPoint);
  } else {
    container.append(element);
  }
}

function createFooterNavigation() {
  const section = document.createElement("section");
  section.className = "mt-8 grid grid-cols-2 gap-8";
  section.setAttribute("aria-label", "Footer links");

  const groups = [
    ["Navigation", [
      ["Products", "index.html"],
      ["Wishlist", "wishlist.html"],
      ["Cart", "cart.html"],
      ["Profile", "profile.html"]
    ]],
    ["Account", [
      ["Sign up", "signup.html"],
      ["Login", "login.html"],
      ["Policy", "policy.html"]
    ]]
  ];

  groups.forEach(([heading, links]) => {
    const nav = document.createElement("nav");
    nav.setAttribute("aria-label", heading);

    const title = document.createElement("h2");
    title.className = "font-bold text-white";
    title.textContent = heading;
    nav.append(title);

    const list = document.createElement("ul");
    list.className = "mt-3 space-y-2 text-sm";
    links.forEach(([label, path]) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = `./${path}`;
      link.className = "focus-ring text-blue-200 hover:text-white";
      link.textContent = label;
      item.append(link);
      list.append(item);
    });
    nav.append(list);
    section.append(nav);
  });

  return section;
}

function mountFooterNavigation(footer) {
  footer.querySelectorAll('nav[aria-label="Footer"], nav[aria-label="Footer navigation"]')
    .forEach(nav => nav.remove());

  footer.querySelectorAll("h3").forEach(heading => {
    if (["navigation", "account"].includes(heading.textContent.trim().toLowerCase())) {
      heading.closest("div")?.remove();
    }
  });
  footer.querySelectorAll('a[href="policy.html"]').forEach(link => link.remove());

  const container = footerContainer(footer);
  if (container !== footer && container.querySelector("#year")) {
    container.classList.remove(
      "flex", "flex-col", "sm:flex-row", "sm:items-center", "sm:justify-between"
    );
    container.classList.add("block");
  }

  const navigation = createFooterNavigation();
  if (container === footer) {
    navigation.classList.add("mx-auto", "max-w-7xl", "px-4", "sm:px-6", "lg:px-8");
  }
  insertBeforeFooterCopyright(footer, container, navigation);
}

function mountFooterSection(contact, loadFailed) {
  const footer = document.querySelector("footer");
  if (!footer) return;

  const container = footerContainer(footer);
  const footerContent = container === footer ? null : container;
  const section = document.createElement("section");
  section.className = "mt-8 border-t border-blue-900 pt-6";
  if (!footerContent) {
    section.classList.add("mx-auto", "max-w-7xl", "px-4", "pb-8", "sm:px-6", "lg:px-8");
  }
  section.setAttribute("aria-label", "Contact and social media");

  const heading = document.createElement("h2");
  heading.className = "font-bold text-white";
  heading.textContent = "Contact Obuvazi";
  section.append(heading);

  const contacts = document.createElement("div");
  contacts.className = "mt-3 flex flex-wrap gap-x-6 gap-y-3";
  const phoneForLink = contact.phone.replace(/[^\d+]/g, "");
  const whatsappDigits = contact.whatsapp.replace(/\D/g, "");
  contacts.append(
    createLink({
      href: `mailto:${contact.email}`,
      icon: "bi-envelope",
      label: `Email: ${contact.email}`
    }),
    createLink({
      href: `tel:${phoneForLink}`,
      icon: "bi-telephone",
      label: `Call: ${contact.phone}`
    }),
    createLink({
      href: `https://wa.me/${whatsappDigits}`,
      icon: "bi-whatsapp",
      label: `WhatsApp: ${contact.whatsapp}`,
      external: true
    })
  );
  section.append(contacts);

  const configuredSocials = socialPlatforms.filter(([platform]) => contact.social[platform]);
  if (configuredSocials.length) {
    const socialHeading = document.createElement("h3");
    socialHeading.className = "mt-5 text-sm font-bold text-white";
    socialHeading.textContent = "Follow Obuvazi";
    section.append(socialHeading);

    const socialLinks = document.createElement("div");
    socialLinks.className = "mt-3 flex flex-wrap gap-x-6 gap-y-3";
    configuredSocials.forEach(([platform, label, icon]) => {
      socialLinks.append(createLink({
        href: contact.social[platform],
        icon,
        label,
        external: true
      }));
    });
    section.append(socialLinks);
  }

  if (loadFailed) {
    const warning = document.createElement("p");
    warning.className = "mt-3 text-xs text-amber-200";
    warning.setAttribute("role", "status");
    warning.textContent = "Showing default contact details because current settings could not be loaded.";
    section.append(warning);
  }

  insertBeforeFooterCopyright(footer, container, section);
}

async function loadContactSettings() {
  try {
    return {
      contact: await loadSiteContactSettings(),
      failed: false
    };
  } catch (error) {
    console.error("Site contact settings could not be loaded:", error);
    return { contact: DEFAULT_SITE_CONTACT, failed: true };
  }
}

const footer = document.querySelector("footer");
if (footer) mountFooterNavigation(footer);

const { contact, failed } = await loadContactSettings();
mountFooterSection(contact, failed);
