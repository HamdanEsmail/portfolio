"use strict";

(() => {
  const shelf = document.querySelector(".shelf");
  const tabs = [...shelf.querySelectorAll(".trophy")];
  const awards = tabs.map(tab => document.getElementById(tab.hash.slice(1)));

  // With scripts disabled these are normal fragment links and all stories are visible.
  shelf.setAttribute("role", "tablist");
  shelf.setAttribute("aria-labelledby", "cabinet-title");
  tabs.forEach((tab, index) => {
    const award = awards[index];
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", award.id);
    award.setAttribute("role", "tabpanel");
    award.setAttribute("aria-labelledby", tab.id);
    award.tabIndex = 0;
  });

  function select(index, remember = false) {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      awards[i].hidden = !on;
    });
    shelf.dispatchEvent(new CustomEvent("award", { detail: index }));
    if (remember) {
      // The fragment points to the shelf, so shared links keep the controls in view.
      try {
        history.replaceState(history.state, "", "#" + tabs[index].id);
      } catch {
        // File viewers may disallow history changes. Selection still works offline.
      }
    }
  }

  function fromHash() {
    const id = location.hash.slice(1);
    const index = tabs.findIndex((tab, i) => tab.id === id || awards[i].id === id);
    if (index >= 0) select(index);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index, true);
    });
    tab.addEventListener("keydown", event => {
      const target = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
        " ": index
      }[event.key];
      if (!Number.isInteger(target)) return;
      event.preventDefault();
      select(target, true);
      tabs[target].focus({ preventScroll: true });
    });
  });
  select(0);
  fromHash();
  window.addEventListener("hashchange", fromHash);
})();
