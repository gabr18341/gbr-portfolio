"use strict";
// Filters deliberately apply only to the five selected projects. Archive groups
// remain separate disclosures and are not included in the selected-work count.
const filters = Array.from(document.querySelectorAll("[data-filter]"));
const cards = Array.from(
  document.querySelectorAll("#selected-projects .port-box"),
);
const count = document.querySelector(".project-count");
function filterProjects(category) {
  let visible = 0;
  for (const card of cards) {
    card.hidden = category !== "all" && card.dataset.category !== category;
    if (!card.hidden) visible++;
  }
  for (const button of filters)
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.filter === category),
    );
  count.textContent = `Showing ${visible} of ${cards.length} selected ${cards.length === 1 ? "project" : "projects"}`;
}
filters.forEach((button) =>
  button.addEventListener("click", () => filterProjects(button.dataset.filter)),
);
filterProjects("all");

const menuButton = document.getElementById("menu-icon");
const navigation = document.getElementById("primary-navigation");
const header = document.getElementById("header");
function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("open", open);
}
menuButton.addEventListener("click", () =>
  setMenu(menuButton.getAttribute("aria-expanded") !== "true"),
);
navigation
  .querySelectorAll("a")
  .forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuButton.getAttribute("aria-expanded") === "true"
  ) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
window
  .matchMedia("(max-width:768px)")
  .addEventListener("change", () => setMenu(false));

const navLinks = Array.from(navigation.querySelectorAll("a"));
const sections = Array.from(document.querySelectorAll("main>section[id]"));
let pendingScroll = false;
function updateNavigation() {
  const position = window.scrollY + header.offsetHeight + 80;
  const section = sections.filter((item) => item.offsetTop <= position).pop();
  navLinks.forEach((link) => {
    if (section && link.hash === `#${section.id}`)
      link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  pendingScroll = false;
}
window.addEventListener(
  "scroll",
  () => {
    if (!pendingScroll) {
      pendingScroll = true;
      requestAnimationFrame(updateNavigation);
    }
  },
  { passive: true },
);
window.addEventListener("resize", updateNavigation);
updateNavigation();

// No backend submission: prepare the visitor's email draft without claiming delivery.
const form = document.getElementById("contact-form");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const subject = `${data.get("topic")}: portfolio enquiry from ${String(data.get("name")).trim()}`;
  const body = `${String(data.get("message")).trim()}\n\nName: ${String(data.get("name")).trim()}\nEmail: ${String(data.get("email")).trim()}`;
  window.location.href = `mailto:gabr18341@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
document.getElementById("copyright-year").textContent =
  new Date().getFullYear();
