"use strict";

(() => {
  const scene = document.querySelector(".scene");
  const control = document.querySelector(".sky-control");
  const trigger = document.querySelector("#sky-trigger");
  const options = document.querySelector("#sky-options");
  const choices = [...options.querySelectorAll("[data-mode]")];
  const label = trigger.querySelector(".sky-label");
  const status = document.querySelector("#sky-status");
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dubai", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  // A fixed point on the UAE coast. No device location, network request or visitor timezone.
  const lat = 25.35, lon = 55.39;
  let mode = "live";
  let current = null;
  let pending = null;
  let tick;

  function getPhase(date) {
    if (!window.SunCalc) return "sunset";
    const { dawn, goldenHourEnd, goldenHour, dusk } = SunCalc.getTimes(date, lat, lon);
    if (date < dawn || date >= dusk) return "night";
    if (date < goldenHourEnd) return "sunrise";
    return date < goldenHour ? "day" : "sunset";
  }

  function paint(phase) {
    // Keep the last complete scene on screen until both the selected art and
    // the corresponding text colors can be switched. Ignore superseded loads.
    if (pending && pending.dataset.phase !== phase) {
      pending.remove();
      pending = null;
    }
    if (current?.dataset.phase === phase || pending) return;
    const layer = document.createElement("picture");
    layer.className = "sky";
    layer.dataset.phase = phase;
    layer.setAttribute("aria-hidden", "true");
    const asset = "img/sharjah" + (phase === "sunset" ? "" : "-" + phase);
    const small = document.createElement("source");
    small.media = "(max-width: 680px)";
    small.srcset = asset + "-mobile.webp";
    const image = new Image();
    image.alt = "";
    image.fetchPriority = "high";
    layer.append(small, image);
    pending = layer;
    image.addEventListener("load", () => {
      if (pending !== layer) return;
      const previous = current;
      current = layer;
      pending = null;
      scene.dataset.phase = phase;
      layer.classList.add("shown");
      if (previous) {
        previous.classList.add("leaving");
        setTimeout(() => previous.remove(), 550);
      }
    }, {once:true});
    image.addEventListener("error", () => {
      if (pending !== layer) return;
      pending = null;
      layer.remove();
      if (!current && phase !== "sunset") paint("sunset");
    }, {once:true});
    scene.insertBefore(layer, scene.querySelector(".inner"));
    image.src = asset + ".webp";
  }

  function refresh() {
    clearTimeout(tick);
    const now = new Date();
    const local = format.format(now);
    const live = getPhase(now);
    const phase = mode === "live" ? live : mode;
    const name = choices.find(option => option.dataset.mode === phase).textContent.trim();
    const liveLabel = "UAE · " + local;
    const text = mode === "live" ? liveLabel : "Preview · " + name;
    label.textContent = text;
    trigger.dataset.phase = phase;
    trigger.setAttribute("aria-label", text + ". " + name + " skyline. Choose a scene");
    options.querySelector("time").textContent = local;
    options.querySelector("time").dateTime = now.toISOString();
    // Announce a new scene without interrupting a screen reader on every minute.
    const message = mode === "live" ? "Live in the UAE, " + name : "Previewing " + name;
    if (status.textContent !== message) status.textContent = message;
    choices.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.mode === mode)));
    paint(phase);
    tick = setTimeout(refresh, 60000 - (now.getTime() % 60000) + 20);
  }

  function toggle(open, restoreFocus = false) {
    options.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    if (restoreFocus) trigger.focus({preventScroll:true});
  }

  trigger.addEventListener("click", () => toggle(options.hidden));
  for (const choice of choices) {
    choice.addEventListener("click", () => {
      mode = choice.dataset.mode;
      toggle(false, true);
      refresh();
    });
  }
  document.addEventListener("pointerdown", event => {
    if (!control.contains(event.target)) toggle(false);
  });
  control.addEventListener("focusout", event => {
    if (!control.contains(event.relatedTarget)) toggle(false);
  });
  control.addEventListener("keydown", event => {
    if (event.key === "Escape" && !options.hidden) {
      event.preventDefault();
      toggle(false, true);
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  window.addEventListener("pageshow", refresh);
  refresh();
  control.hidden = false;
})();
