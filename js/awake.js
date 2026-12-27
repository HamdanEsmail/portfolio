"use strict";

/* The trophies wake up, look at the visitor and talk, like the actors in Object Lesson.
   Faces are drawn on the same coarse grid as the trophy art and scaled up with it. */
(() => {
  const button = document.getElementById("wake");
  const shelf = document.querySelector(".shelf");
  const speech = document.querySelector(".speech");
  const line = speech.querySelector(".line");
  const tabs = [...shelf.querySelectorAll(".trophy")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const GRID = 167;
  const INK = "#08031f", CREAM = "#fff6e0", GOLD = "#d98f12", SHINE = "#ffd052", TEAL = "#0fa796", DEEP = "#075a5e";

  // Eye centres, sizes and mouths sit where each trophy has room for them. The gem and the badge are the noses.
  const cast = {
    "trophy-hackerrank": { eyes: [[60, 52], [112, 52]], r: 9.5, lid: .46, mouth: [86, 79, 8], say: "500 ad budgets in 24 hours. I’m made of gold, and I’m still tired." },
    "trophy-buildbreak": { eyes: [[73, 31], [99, 31]], r: 9.5, lid: 0, mouth: [86, 77, 9], say: "I heard you. If you didn’t say it, you don’t get the mark." },
    "trophy-ayn": { watcher: [84, 66], say: "I was awake the whole time." },
    "trophy-ecohome": { eyes: [[56, 72], [80, 72]], r: 7.5, lid: .12, mouth: null, say: "Eleven sensors. I knew you were coming." }
  };
  const actors = tabs.map((tab, i) => ({ tab, ...cast[tab.id], look: [0, 0], next: 0, blink: 0, open: 0, delay: i * 130 }));

  let awake = false, talking = null, until = 0, timer = 0, born = 0;
  let pointer = null, near = true;

  function oval(ctx, cx, cy, rx, ry, fill, clip) {
    ctx.fillStyle = fill;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry;
        if (u * u + v * v < 1 && (!clip || clip(x + .5, y + .5))) ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function pair(ctx, a, open) {
    a.eyes.forEach(([x, y]) => {
      const { r } = a;
      oval(ctx, x, y, r + 1.6, r + 2.6, INK);
      oval(ctx, x, y, r, r + 1, CREAM);
      const px = x + a.look[0] * r * .42, py = y + a.look[1] * r * .42;
      oval(ctx, px, py, r * .52, r * .6, INK);
      ctx.fillStyle = CREAM;
      ctx.fillRect(Math.round(px - r * .28), Math.round(py - r * .38), 2, 2);
      // The lid comes down from above: a little for the tired cup, all the way in a blink.
      const down = Math.max(a.lid, 1 - open), edge = y - r - 1 + down * (2 * r + 2);
      if (down > .02) {
        oval(ctx, x, y, r, r + 1, GOLD, (px2, py2) => py2 < edge);
        oval(ctx, x, y, r, r + 1, SHINE, (px2, py2) => py2 < edge && py2 < y - r + 2.4);
        oval(ctx, x, y, r, r + 1, INK, (px2, py2) => py2 >= edge - 1.5 && py2 < edge);
      }
    });
  }

  function watcher(ctx, a, open) {
    const [x, y] = a.watcher, half = 26;
    const inside = (px, py) => {
      const u = (px - x) / half;
      if (Math.abs(u) >= 1) return false;
      const curve = 1 - u * u;
      return py > y - 11.5 * curve && py < y + 11 * curve;
    };
    oval(ctx, x, y, half, 12, CREAM, inside);
    const px = x + a.look[0] * 11, py = y + a.look[1] * 3;
    oval(ctx, px, py, 12, 12.5, INK, inside);
    oval(ctx, px, py, 11, 11.5, DEEP, inside);
    oval(ctx, px, py + 2, 9.5, 9, TEAL, inside);
    oval(ctx, px, py, 5.5, 5.8, INK, inside);
    oval(ctx, px - 4, py - 5, 3, 2.6, "#ffffff", inside);
    const edge = y - 12 + (1 - open) * 24;
    if (open < .98) {
      oval(ctx, x, y, half, 12, GOLD, (qx, qy) => inside(qx, qy) && qy < edge);
      oval(ctx, x, y, half, 12, INK, (qx, qy) => inside(qx, qy) && qy >= edge - 1.6 && qy < edge);
    }
  }

  function mouth(ctx, a, now) {
    if (!a.mouth) return;
    const [x, y, w] = a.mouth;
    if (talking === a && now < until) {
      const gape = 2.2 + 3 * Math.abs(Math.sin(now / 95) * Math.sin(now / 61 + 1));
      oval(ctx, x, y, w * .8 + 1.4, gape + 1.4, INK);
      oval(ctx, x, y, w * .8, gape, "#7c1027");
      oval(ctx, x, y + gape * .55, w * .45, gape * .4, "#f0615f");
      return;
    }
    // A quiet mouth: the cup's droops a little, the others smile.
    const bend = a.lid > .4 ? -1.6 : 3;
    ctx.fillStyle = INK;
    for (let dx = -w; dx <= w; dx++) {
      const dy = bend * (1 - (dx / w) ** 2);
      ctx.fillRect(x + dx, Math.round(y + dy - 1), 1, 2);
    }
  }

  function draw(now) {
    for (const a of actors) {
      const age = now - born - a.delay;
      let open = calm.matches ? 1 : Math.min(1, Math.max(0, age / 320));
      if (!calm.matches) {
        if (now > a.next) { a.blink = now; a.next = now + 2200 + Math.random() * 3600; }
        const b = (now - a.blink) / 210;
        if (b < 1 && age > 700) open = Math.min(open, Math.abs(2 * b - 1));
      }
      const box = a.canvas.getBoundingClientRect();
      let tx = 0, ty = .15;
      if (pointer) {
        const dx = pointer[0] - (box.left + box.width / 2), dy = pointer[1] - (box.top + box.height * .35);
        const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / box.width);
        tx = dx / d * k; ty = dy / d * k;
      }
      const ease = calm.matches ? 1 : .3;
      a.look[0] += (tx - a.look[0]) * ease;
      a.look[1] += (ty - a.look[1]) * ease;
      const ctx = a.canvas.getContext("2d");
      ctx.clearRect(0, 0, GRID, GRID);
      if (a.watcher) watcher(ctx, a, open); else pair(ctx, a, open);
      if (age > 200 || calm.matches) mouth(ctx, a, now);
    }
  }

  function step() {
    if (!awake) return;
    const now = performance.now();
    if (near) draw(now);
    if (line.dataset.start) {
      const shown = calm.matches ? Infinity : (now - Number(line.dataset.start)) / 26;
      const text = talking.say, n = Math.max(0, Math.min(text.length, Math.floor(shown)));
      line.querySelector(".said").textContent = text.slice(0, n);
      line.querySelector(".unsaid").textContent = text.slice(n);
      if (n === text.length) delete line.dataset.start;
    }
    // Twenty pictures a second suit the pixel art and leave the processor alone.
    timer = setTimeout(() => requestAnimationFrame(step), calm.matches ? 200 : 50);
  }

  function talk(index, wait = 0) {
    const a = talking = actors[index], now = performance.now();
    until = calm.matches ? 0 : now + wait + a.say.length * 26 + 120;
    line.innerHTML = '<span class="sr-only"></span><span aria-hidden="true"><span class="said"></span><span class="unsaid"></span></span>';
    line.querySelector(".sr-only").textContent = a.say;
    line.querySelector(".unsaid").textContent = a.say;
    line.dataset.start = now + wait;
    aim();
  }

  function aim() {
    const band = speech.getBoundingClientRect(), box = talking.tab.getBoundingClientRect();
    speech.style.setProperty("--tail", (box.left + box.width / 2 - band.left) / band.width * 100 + "%");
  }

  // The shelf often sits at the edge of the screen. Bring the bubble in, but never push the trophies out.
  function bring() {
    const below = speech.getBoundingClientRect().bottom + 20 - innerHeight;
    const room = shelf.getBoundingClientRect().top - 12;
    const by = Math.min(below, room);
    if (by > 0) window.scrollBy({ top: by, behavior: calm.matches ? "auto" : "smooth" });
  }

  const selected = () => Math.max(0, tabs.findIndex(tab => tab.getAttribute("aria-selected") === "true"));

  function wake(on) {
    awake = on;
    clearTimeout(timer);
    button.setAttribute("aria-pressed", String(on));
    button.textContent = on ? "Let them sleep" : "Wake them up";
    shelf.classList.toggle("awake", on);
    speech.hidden = !on;
    if (!on) {
      actors.forEach(a => { a.canvas?.remove(); a.canvas = null; });
      line.textContent = "";
      delete line.dataset.start;
      return;
    }
    born = performance.now();
    for (const a of actors) {
      a.canvas = document.createElement("canvas");
      a.canvas.width = a.canvas.height = GRID;
      a.canvas.className = "face";
      a.canvas.setAttribute("aria-hidden", "true");
      a.next = born + 1500 + Math.random() * 3000;
      a.tab.querySelector(".collectible").after(a.canvas);
    }
    talk(selected(), 650);
    bring();
    step();
  }

  button.hidden = false;
  button.addEventListener("click", () => wake(!awake));
  shelf.addEventListener("award", event => { if (awake) { talk(event.detail); bring(); } });
  window.addEventListener("pointermove", event => { pointer = [event.clientX, event.clientY]; }, { passive: true });
  window.addEventListener("pointerdown", event => { pointer = [event.clientX, event.clientY]; }, { passive: true });
  new IntersectionObserver(([entry]) => { near = entry.isIntersecting; }).observe(shelf);
  window.addEventListener("resize", () => { if (awake) aim(); });
  document.querySelectorAll("[data-wake]").forEach(link => {
    link.hidden = false;
    link.addEventListener("click", () => { if (!awake) wake(true); });
  });
})();
