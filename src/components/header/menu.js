const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector("#primary-nav");
const smallScreen = window.matchMedia("(max-width: 760px)");

function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuButton
    .querySelector("use")
    .setAttribute("href", open ? "#icon-close" : "#icon-menu");
  nav.dataset.collapsed = String(!open && smallScreen.matches);
}

function configureMenu() {
  menuButton.hidden = !smallScreen.matches;
  setMenu(false);
}

menuButton.addEventListener("click", () =>
  setMenu(menuButton.getAttribute("aria-expanded") !== "true"),
);
nav.addEventListener("click", (event) => {
  if (event.target.closest("a") && smallScreen.matches) setMenu(false);
});
document.querySelector(".site-header").addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuButton.getAttribute("aria-expanded") === "true"
  ) {
    setMenu(false);
    menuButton.focus();
  }
});
smallScreen.addEventListener("change", configureMenu);
configureMenu();
