const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const primaryNav = menuToggle.closest("nav");
const menuIcon = menuToggle.querySelector("img");
const mobileViewport = window.matchMedia("(max-width: 75rem)");

let isOpen = false;

function setMenuOpen(open) {
  isOpen = mobileViewport.matches && open;
  navigation.hidden = mobileViewport.matches && !isOpen;
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuIcon.src = isOpen ? "./img/icon-close.svg" : "./img/icon-hamburger.svg";
  document.body.classList.toggle("menu-open", isOpen);
}

function closeMenu({ restoreFocus = false } = {}) {
  if (!isOpen) return;

  setMenuOpen(false);
  if (restoreFocus) menuToggle.focus();
}

function syncLayout() {
  const focused = document.activeElement;
  const focusWasInMenu = navigation.contains(focused);
  const focusWasOnToggle = focused === menuToggle;

  menuToggle.hidden = !mobileViewport.matches;
  setMenuOpen(false);

  // Keep keyboard focus on a visible control when the breakpoint changes.
  if (mobileViewport.matches && focusWasInMenu) {
    menuToggle.focus();
  } else if (!mobileViewport.matches && focusWasOnToggle) {
    navigation.querySelector("a[href]")?.focus();
  }
}

primaryNav.classList.add("menu-ready");
syncLayout();
mobileViewport.addEventListener("change", syncLayout);

menuToggle.addEventListener("click", () => {
  setMenuOpen(!isOpen);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isOpen) {
    event.preventDefault();
    closeMenu({ restoreFocus: true });
  }
});

document.addEventListener("click", (event) => {
  if (isOpen && !primaryNav.contains(event.target)) {
    closeMenu({ restoreFocus: true });
  }
});

// This is a disclosure, not a modal: Tab can leave the navigation naturally.
document.addEventListener("focusin", (event) => {
  if (isOpen && !primaryNav.contains(event.target)) {
    closeMenu();
  }
});

navigation.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || !isOpen || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  const destination = document.getElementById(link.hash.slice(1));
  closeMenu();
  // Leave native fragment navigation and history intact, but move focus to
  // the content rather than leaving it inside the now-hidden menu.
  destination?.focus({ preventScroll: true });
});
