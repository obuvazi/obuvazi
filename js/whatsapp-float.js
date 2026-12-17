import { buildWhatsAppUrl } from "./whatsapp-order.js";
import { loadSiteContactSettings } from "./site-contact-settings.js";

if (!document.getElementById("whatsappFloat")) {
  const button = document.createElement("a");
  button.id = "whatsappFloat";
  button.className = "whatsapp-float";
  button.href = "#";
  button.target = "_blank";
  button.rel = "noopener noreferrer";
  button.setAttribute("aria-label", "Chat with Obuvazi on WhatsApp");
  button.setAttribute("aria-disabled", "true");
  button.innerHTML = '<i class="bi bi-whatsapp" aria-hidden="true"></i><span>Chat with us</span>';
  button.addEventListener("click", event => {
    if (button.getAttribute("aria-disabled") === "true") event.preventDefault();
  });

  document.body.append(button);

  loadSiteContactSettings()
    .then(contact => {
      button.href = buildWhatsAppUrl("Hello Obuvazi, I need help.", contact.whatsapp);
      button.removeAttribute("aria-disabled");
    })
    .catch(error => {
      console.error("WhatsApp chat contact could not be loaded:", error);
      button.setAttribute("aria-label", "WhatsApp chat unavailable; contact settings could not be loaded");
      button.title = "WhatsApp chat is unavailable. Check your connection and reload.";
      button.classList.add("opacity-60", "cursor-not-allowed");
      button.innerHTML = '<i class="bi bi-whatsapp" aria-hidden="true"></i><span>Chat unavailable</span>';
    });
}
