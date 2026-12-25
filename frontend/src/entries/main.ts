import "../styles/main.css";

function initNavbarScroll(): void {
  const header = document.getElementById("site-header");
  if (!header) return;

  const update = (): void => {
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
}

function initMobileMenu(): void {
  const toggle = document.getElementById("mobile-menu-toggle");
  const menu = document.getElementById("mobile-menu");
  const iconOpen = document.getElementById("menu-icon-open");
  const iconClose = document.getElementById("menu-icon-close");
  if (!toggle || !menu) return;

  const setOpen = (open: boolean): void => {
    menu.classList.toggle("hidden", !open);
    toggle.setAttribute("aria-expanded", String(open));
    iconOpen?.classList.toggle("hidden", open);
    iconClose?.classList.toggle("hidden", !open);
  };

  toggle.addEventListener("click", () => {
    const isHidden = menu.classList.contains("hidden");
    setOpen(isHidden);
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavbarScroll();
  initMobileMenu();
});
