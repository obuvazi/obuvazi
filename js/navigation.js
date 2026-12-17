(() => {
  const fileName = window.location.pathname.split("/").pop() || "index.html";
  const isAdmin = fileName.startsWith("admin-") && fileName !== "admin-login.html";
  const header = document.querySelector("header");

  if (!isAdmin) {
    document.querySelectorAll("nav a, footer a").forEach(link => {
      if (link.textContent.trim() !== "Home") return;

      const breadcrumb = link.closest('nav[aria-label="Breadcrumb"]');
      const separator = link.nextElementSibling;
      if (breadcrumb && separator && (separator.tagName === "I" || separator.textContent.trim() === "/")) {
        separator.remove();
      }
      const listItem = link.closest("li");
      if (listItem) listItem.remove();
      else link.remove();
    });

    document.querySelectorAll('a[aria-label="Obuvazi home"]').forEach(link => {
      link.setAttribute("aria-label", "Obuvazi catalog");
    });

    document.querySelector('nav[aria-label="Mobile and tablet navigation"] .grid-cols-4')
      ?.classList.replace("grid-cols-4", "grid-cols-3");
  }

  if (!header) return;

  const navItems = isAdmin
    ? [
        ["admin-index.html", "Dashboard", "bi-speedometer2"],
        ["admin-products.html", "Products", "bi-box-seam"],
        ["admin-categories.html", "Categories", "bi-tags"],
        ["admin-profile.html", "Profile", "bi-person-circle"]
      ]
    : [
          ["index.html", "Products", "bi-grid"],
        ["wishlist.html", "Wishlist", "bi-heart"],
        ["cart.html", "Cart", "bi-cart3"],
        ["profile.html", "Profile", "bi-person-fill"]
      ];

  const createMenuButton = () => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "focus-ring flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-blue-50 hover:text-blue-800";
    button.setAttribute("aria-label", "More navigation");
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-expanded", "false");
    button.innerHTML = '<i class="bi bi-list text-2xl" aria-hidden="true"></i>';
    return button;
  };

  const createDrawer = () => {
    const backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.className = "fixed inset-0 z-[80] hidden bg-slate-950/50";
    backdrop.setAttribute("aria-label", "Close navigation");

    const drawer = document.createElement("aside");
    drawer.id = "siteNavigationDrawer";
    drawer.className = `fixed inset-y-0 right-0 z-[90] ${isAdmin ? "flex" : "hidden lg:flex"} h-dvh w-80 max-w-[92vw] translate-x-full flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform duration-300`;
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("aria-labelledby", "siteNavigationTitle");

    const items = navItems.map(([href, label, icon]) => {
      const current = fileName === href ? ' aria-current="page"' : "";
      const activeClass = current ? " bg-blue-50 text-blue-800" : "";
      const itemClass = `nav-link focus-ring flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-800${activeClass}`;
      return `<a href="./${href}"${current} class="${itemClass}"><i class="bi ${icon} w-5 text-center text-lg" aria-hidden="true"></i><span>${label}</span></a>`;
    }).join("");

    drawer.innerHTML = `
      <div class="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 px-5">
        <div class="flex items-center gap-3">
          <img src="./images/obuvazi-symbol.png" alt="" class="h-10 w-10 rounded-xl object-contain">
          <div>
            <p id="siteNavigationTitle" class="font-black tracking-wide text-slate-900">OBUVAZI</p>
            <p data-admin-account-label class="text-xs font-semibold text-slate-500">${isAdmin ? "Admin account" : "Navigation"}</p>
          </div>
        </div>
        <button type="button" data-nav-close class="focus-ring flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100" aria-label="Close navigation">
          <i class="bi bi-x-lg" aria-hidden="true"></i>
        </button>
      </div>
      <nav class="flex-1 space-y-1 overflow-y-auto p-4" aria-label="${isAdmin ? "Admin navigation" : "Primary navigation"}">${items}</nav>
      ${isAdmin ? `
        <div class="border-t border-slate-200 p-4">
          <button type="button" data-signout class="flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700">
            <i class="bi bi-box-arrow-right w-5 text-center text-lg" aria-hidden="true"></i><span>Sign out</span>
          </button>
        </div>
      ` : ""}
    `;

    document.body.append(backdrop, drawer);
    return { backdrop, drawer };
  };

  const { backdrop, drawer } = createDrawer();

  if (isAdmin) {
    document.querySelector("body > aside.fixed.inset-y-0.left-0:not(#drawer)")?.remove();
    header.querySelectorAll('nav[aria-label*="admin navigation" i]').forEach(nav => nav.remove());

    header.classList.remove("lg:ml-72");
    document.querySelectorAll("main").forEach(element => {
      element.classList.remove("lg:ml-72", "pb-28", "sm:pb-28");
    });
    document.querySelectorAll("#protectedApp .pb-28, #protectedApp .sm\\:pb-28").forEach(element => {
      element.classList.remove("pb-28", "sm:pb-28");
    });

    const legacyDrawer = document.getElementById("drawer");
    const shade = document.getElementById("shade");
    const openButton = document.getElementById("openMenu");

    if (legacyDrawer) legacyDrawer.remove();
    if (shade) shade.remove();
    if (openButton) openButton.remove();

    const signOut = header.querySelector("[data-signout]");
    const button = createMenuButton();
    button.setAttribute("aria-label", "More admin navigation");
    signOut?.insertAdjacentElement("afterend", button);

    if (!signOut) header.querySelector(".flex.items-center.gap-3")?.append(button);

  } else {
    document.querySelectorAll(".desktop-sidebar").forEach(sidebar => sidebar.remove());
    document.querySelectorAll(".main-with-sidebar").forEach(element => {
      element.style.marginLeft = "0";
      element.classList.remove("ml-20");
    });
    header.classList.remove("lg:left-20");
    document.getElementById("searchPanel")?.classList.remove("lg:left-20");

    const cartLink = header.querySelector('a[aria-label="Shopping cart"], a[href$="cart.html"]');
    const button = createMenuButton();
    button.classList.add("hidden", "lg:flex");
    if (cartLink) {
      cartLink.insertAdjacentElement("afterend", button);
    } else {
      const actions = header.querySelector(".ml-auto, .flex.items-center.justify-between, .mx-auto.flex.items-center") || header;
      if (actions.classList.contains("mx-auto")) button.classList.add("ml-auto");
      actions.append(button);
    }
  }

  const menuButton = header.querySelector('button[aria-label="More navigation"], button[aria-label="More admin navigation"]');

  const closeMenu = () => {
    backdrop.classList.add("hidden");
    drawer.classList.add("translate-x-full");
    drawer.classList.remove("translate-x-0");
    drawer.setAttribute("aria-hidden", "true");
    menuButton?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    menuButton?.focus();
  };

  const openMenu = () => {
    backdrop.classList.remove("hidden");
    drawer.classList.remove("translate-x-full");
    drawer.classList.add("translate-x-0");
    drawer.setAttribute("aria-hidden", "false");
    menuButton?.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    drawer.querySelector("[data-nav-close]")?.focus();
  };

  menuButton?.addEventListener("click", openMenu);
  backdrop.addEventListener("click", closeMenu);
  drawer.querySelector("[data-nav-close]")?.addEventListener("click", closeMenu);
  drawer.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !drawer.classList.contains("translate-x-full")) {
      closeMenu();
      menuButton?.focus();
    }
  });
})();
