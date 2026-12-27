"use strict";

// Project links can be shared directly, including links to a closed entry.
function revealProject() {
  const project = document.getElementById(location.hash.slice(1));
  if (project instanceof HTMLDetailsElement) project.open = true;
}
revealProject();
window.addEventListener("hashchange", revealProject);
// A second click on the same link changes no address, so it has to open the entry itself.
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  const project = link && document.getElementById(link.hash.slice(1));
  if (project instanceof HTMLDetailsElement) project.open = true;
});

// Keep the original image links useful when dialogs or JavaScript are unavailable.
const photo = document.getElementById("photo");
if (photo && photo.showModal) {
  const frame = photo.querySelector("img");
  document.querySelectorAll("[data-photo]").forEach(link => {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      frame.alt = link.dataset.photo;
      frame.src = link.href;
      photo.querySelector("#caption").textContent = link.dataset.photo;
      photo.querySelector(".original").href = link.href;
      photo.showModal();
    });
  });
  photo.addEventListener("click", event => {
    if (event.target !== photo) return;
    const rect = photo.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) photo.close();
  });
  photo.addEventListener("close", () => frame.removeAttribute("src"));
}

