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
    cut: ["Gone. The rest of the email may go on to the assistant.", "Hide it again"]
  };
  let state = "", held = false, over = 0, frame = 0;

  function place(x, y) {
    const box = letter.getBoundingClientRect(), mark = secret.getBoundingClientRect();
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
    if (next === "search") { held = false; over = 0; drift(); }
  }

  // Until somebody takes the lamp it wanders over the letter by itself.
  function drift() {
    cancelAnimationFrame(frame);
    const tick = now => {
      if (held || state !== "search") return;
      const box = letter.getBoundingClientRect();
      if (box.width && box.bottom > 0 && box.top < innerHeight) {
        const t = calm.matches ? 1.1 : now / 1900;
        place(box.left + box.width * (.5 + .36 * Math.sin(t)), box.top + box.height * (.56 + .24 * Math.sin(t * .63 + 1)));
      }
      if (!calm.matches) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function move(event) {
    if (state === "cut") return;
    held = true;
    const on = place(event.clientX, event.clientY);
    if (state !== "search") return;
    if (!on) { over = 0; return; }
    over ||= event.timeStamp;
    if (event.timeStamp - over > 260 || event.type === "pointerdown") show("found");
  }

  letter.addEventListener("pointermove", move);
  letter.addEventListener("pointerdown", move);
  button.addEventListener("click", () => {
    if (state === "search") {
      held = true;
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
