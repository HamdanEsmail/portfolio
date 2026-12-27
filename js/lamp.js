"use strict";

/* A letter with one line that is white on white. The violet lamp shows it, the scissors take it out.
   Without this script the line is simply visible in violet. */
(() => {
  const demo = document.querySelector(".lamp-demo");
  if (!demo) return;
  const letter = demo.querySelector(".letter");
  const secret = demo.querySelector(".secret mark");
  const hint = demo.querySelector(".hint");
  const button = demo.querySelector(".reveal");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const texts = {
    search: ["One line in this invented email is not for you. Move the lamp over it.", "Show me"],
    found: ["There it is. You couldn’t see it, but an AI that reads your mail would.", "Cut it out"],
    cut: ["Only that line is gone. The rest of the email goes on to the assistant.", "Start again"]
  };
  let state = "", held = false, dwell = 0, frame = 0, pressed = 0;
  let lamp = null;

  function place(x, y) {
    const box = letter.getBoundingClientRect(), mark = secret.getBoundingClientRect();
    lamp = [x - box.left, y - box.top];
    letter.style.setProperty("--lx", x - box.left + "px");
    letter.style.setProperty("--ly", y - box.top + "px");
    secret.style.setProperty("--mx", x - mark.left + "px");
    secret.style.setProperty("--my", y - mark.top + "px");
    return x > mark.left - 8 && x < mark.right + 8 && y > mark.top - 10 && y < mark.bottom + 10;
  }

  function show(next) {
    state = next;
    [hint.textContent, button.textContent] = texts[next];
    // The letter keeps its height when the line goes, so nothing below it jumps.
    letter.style.minHeight = next === "cut" ? letter.offsetHeight + "px" : "";
    demo.dataset.state = next;
    leave();
    if (next === "search") { held = false; drift(); }
  }

  // Until somebody takes the lamp it wanders over the letter by itself.
  function drift() {
    cancelAnimationFrame(frame);
    const tick = now => {
      if (held || state !== "search") return;
      const box = letter.getBoundingClientRect();
      if (box.width && box.bottom > 0 && box.top < innerHeight) {
        const t = calm.matches ? 1.1 : now / 1900;
        const x = box.width * (.5 + .36 * Math.sin(t)), y = box.height * (.56 + .24 * Math.sin(t * .63 + 1));
        // Let go somewhere else, it glides back to its path.
        const k = calm.matches || !lamp ? 1 : .07, [fx, fy] = lamp || [x, y];
        place(box.left + fx + (x - fx) * k, box.top + fy + (y - fy) * k);
      }
      if (!calm.matches) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function leave() {
    clearTimeout(dwell);
    dwell = 0;
  }

  // Resting on the line finds it, and so does a tap. A finger that only scrolls past does not.
  function move(event) {
    if (state === "cut") return;
    held = true;
    const on = place(event.clientX, event.clientY);
    if (state !== "search") return;
    if (!on) leave();
    else dwell ||= setTimeout(() => show("found"), 260);
  }

  function release() {
    if (state !== "search") return;
    leave();
    held = false;
    drift();
  }

  letter.addEventListener("pointermove", move);
  letter.addEventListener("pointerdown", move);
  letter.addEventListener("pointercancel", release);
  letter.addEventListener("pointerleave", release);
  letter.addEventListener("click", event => {
    if (state === "search" && place(event.clientX, event.clientY)) show("found");
  });
  button.addEventListener("click", event => {
    // A double click would cut the line before anyone has read it.
    if (event.timeStamp - pressed < 500) return;
    pressed = event.timeStamp;
    if (state === "search") {
      const mark = secret.getBoundingClientRect();
      place(mark.left + mark.width * .45, mark.top + mark.height / 2);
      show("found");
    } else show(state === "found" ? "cut" : "search");
  });

  button.hidden = false;
  demo.classList.add("live");
  show("search");
  demo.closest("details").addEventListener("toggle", event => {
    if (event.target.open && state === "search" && !held) drift();
  });
})();
