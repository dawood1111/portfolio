// The moving picture: every square is one company. Selecting a table moves the
// same squares into a new place, following the rules of that table.
// The companies are made up.
const stage = (() => {
  const canvas = document.getElementById("stage");
  const tip = document.getElementById("tip");
  const ctx = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ink = "#10233f";
  const blue = "#1b5cff";
  const red = "#e8472b";
  const colors = {
    bronze: [248, 223, 204],
    silver: [228, 233, 240],
    gold: [255, 233, 148],
  };

  /* ---------- The companies ---------- */

  // A fixed start number, so everyone sees the same companies.
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const pick = (list, weights) => {
    let n = random() * weights.reduce((a, b) => a + b);
    return list.find((_, i) => (n -= weights[i]) < 0) ?? list[0];
  };

  const countries = ["Jordan", "Spain", "Chile", "Japan"];
  const industries = ["Banking", "Textiles", "Food", "Software", "Logistics"];
  const sizes = ["Small", "Medium", "Enterprise"];

  const companies = Array.from({ length: 300 }, (_, i) => {
    const country = pick(countries, [5, 4, 3, 4]);
    const lean = countries.indexOf(country);
    const employees = Math.round(60 * Math.pow(160, Math.pow(random(), [1.5, 0.95, 1.2, 0.65][lean])));
    return {
      name: `Company ${i + 1}`,
      country,
      industry: pick(industries, industries.map((_, k) => 1 + ((k * 3 + lean * 2) % 5))),
      employees,
      size: employees <= 1000 ? "Small" : employees <= 3000 ? "Medium" : "Enterprise",
    };
  });
  const repeats = Array.from({ length: 24 }, (_, i) => ({ ...companies[i * 12], repeat: true }));
  const dots = [...companies, ...repeats].map((company) => ({
    ...company,
    u: random(),
    v: random(),
    turn: (random() - 0.5) * 2.4,
    delay: random() * 0.35,
    now: null,
  }));

  const total = (list) => list.reduce((sum, d) => sum + d.employees, 0);
  const mean = (list) => total(list) / list.length;
  const real = dots.filter((d) => !d.repeat);
  const of = (key, value, list = real) => list.filter((d) => d[key] === value);
  const byEmployees = (a, b) => b.employees - a.employees;

  /* ---------- One layout for each table ---------- */

  let W = 0;
  let H = 0;
  const pad = () => (W < 700 ? 16 : 30);
  const gone = (d) => ({ x: d.now?.x ?? d.u * W, y: H + 40, s: 8, a: 0, turn: d.turn });

  // Places squares in rows inside a box. Returns the size of one square.
  function fill(put, list, x, y, w, h, max = 18) {
    let cell = max;
    while (cell > 4 && Math.ceil(list.length / Math.max(1, Math.floor(w / cell))) * cell > h) cell -= 0.5;
    const columns = Math.max(1, Math.floor(w / cell));
    list.forEach((d, i) =>
      put(d, { x: x + ((i % columns) + 0.5) * cell, y: y + (Math.floor(i / columns) + 0.5) * cell, s: cell - 2.5, a: 1, turn: 0 })
    );
    return cell;
  }

  const layouts = {
    bronze(put) {
      const p = pad();
      dots.forEach((d) =>
        put(d, { x: p + d.u * (W - 2 * p), y: 74 + d.v * (H - 110), s: 11, a: 1, turn: d.turn, mark: d.repeat })
      );
      return [{ text: "324 raw rows. The 24 red ones arrived twice.", x: p, y: 40, big: true }];
    },

    silver(put) {
      const p = pad();
      const narrow = W < 700;
      const text = [{ text: W < 700 ? "300 clean rows, labelled by size" : "300 clean rows, labelled by company size", x: p, y: 40, big: true }];
      sizes.forEach((size, i) => {
        const list = of("size", size).sort(byEmployees);
        const w = (W - 2 * p) / (narrow ? 1 : 3);
        const x = p + (narrow ? 0 : i * w);
        const y = narrow ? 74 + i * ((H - 84) / 3) : 84;
        text.push({ text: `${size}, ${list.length}`, x, y });
        fill(put, list, x, y + 12, w - 30, narrow ? (H - 84) / 3 - 34 : H - 130, 27);
      });
      return text;
    },

    top(put) {
      const p = pad();
      const columns = W < 700 ? 2 : 4;
      const w = (W - 2 * p) / columns;
      const h = (H - 66) / (4 / columns);
      const text = [{ text: "The top three industries in each country", x: p, y: 40, big: true }];
      countries.forEach((country, i) => {
        const x = p + (i % columns) * w;
        const y = 82 + Math.floor(i / columns) * h;
        text.push({ text: country, x, y, bold: true });
        industries
          .map((industry) => ({ industry, list: of("industry", industry, of("country", country)) }))
          .sort((a, b) => total(b.list) - total(a.list))
          .forEach(({ industry, list }, rank) => {
            if (rank > 2) return list.forEach((d) => put(d, gone(d)));
            const row = (h - 38) / 3;
            text.push({ text: `${rank + 1}. ${industry}`, x, y: y + 24 + rank * row });
            fill(put, list.sort(byEmployees), x, y + 32 + rank * row, w - 24, row - 32, 24);
          });
      });
      return text;
    },

    avg(put) {
      const p = pad();
      const left = p + (W < 700 ? 62 : 90);
      const scale = (n) => left + ((Math.log(n) - Math.log(50)) / (Math.log(10000) - Math.log(50))) * (W - p - left);
      const row = (H - 130) / 4;
      const all = mean(real);
      const lines = [{ x: scale(all), y1: 84, y2: H - 42, dash: true }];
      const text = [
        { text: W < 700 ? "Average headcount by country" : "Average headcount, compared with the global average", x: p, y: 40, big: true },
        { text: `Global average ${Math.round(all).toLocaleString("en-US")}`, x: scale(all), y: 74, align: W < 700 ? "right" : "center" },
        { text: "100 employees", x: scale(100), y: H - 16, align: "center" },
        { text: "1,000", x: scale(1000), y: H - 16, align: "center" },
        { text: "10,000", x: scale(10000), y: H - 16, align: "right" },
      ];
      countries.forEach((country, i) => {
        const y = 90 + row * (i + 0.5);
        const list = of("country", country);
        text.push({ text: country, x: p, y: y + 6, bold: true });
        list.forEach((d) => put(d, { x: scale(d.employees), y: y + (d.v - 0.5) * row * 0.62, s: 8, a: 0.55, turn: 0 }));
        lines.push({ x: scale(mean(list)), y1: y - row * 0.42, y2: y + row * 0.42, wide: true });
      });
      return Object.assign(text, { lines });
    },

    pct(put) {
      const p = pad();
      const text = [{ text: "Where all employees work", x: p, y: 40, big: true }];
      const lines = [];
      const gap = 14;
      const w = W - 2 * p - gap * 3;
      let x = p;
      countries.forEach((country, i) => {
        const list = of("country", country).sort(byEmployees);
        const share = total(list) / total(real);
        text.push({ text: country, x, y: 84, bold: true });
        text.push({ text: `${(share * 100).toFixed(1)}%`, x, y: 112, big: true });
        // The squares fill the whole box, so its width shows the share.
        const box = share * w;
        const h = H - 160;
        const columns = Math.max(1, Math.round(Math.sqrt((list.length * box) / h)));
        const rows = Math.ceil(list.length / columns);
        list.forEach((d, k) =>
          put(d, {
            x: x + ((k % columns) + 0.5) * (box / columns),
            y: 130 + (Math.floor(k / columns) + 0.5) * (h / rows),
            s: Math.min(box / columns, h / rows) * (0.3 + 0.62 * Math.sqrt(d.employees / 10000)),
            a: 1,
            turn: 0,
          })
        );
        x += box;
        if (i < 3) lines.push({ x: x + gap / 2, y1: 68, y2: H - 26 });
        x += gap;
      });
      return Object.assign(text, { lines });
    },

    size(put) {
      const p = pad();
      const left = p + (W < 700 ? 74 : 110);
      const w = (W - p - left) / 3;
      const row = (H - 100) / 5;
      const text = [{ text: "How many companies of each size", x: p, y: 40, big: true }];
      sizes.forEach((size, i) => text.push({ text: size, x: left + i * w, y: 76, bold: true }));
      industries.forEach((industry, k) => {
        const y = 90 + k * row;
        text.push({ text: industry, x: p, y: y + 20 });
        sizes.forEach((size, i) => {
          const list = of("size", size, of("industry", industry));
          text.push({ text: String(list.length), x: left + i * w, y: y + 20, bold: true });
          fill(put, list, left + i * w + 30, y + 6, w - 44, row - 12, 21);
        });
      });
      return text;
    },
  };

  /* ---------- Drawing ---------- */

  let current = "bronze";
  let text = [];
  let start = 0;
  let length = 0;
  let frame = 0;
  let ground = colors.bronze;
  let groundFrom = ground;

  const layerOf = (name) => (name === "bronze" || name === "silver" ? name : "gold");
  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  const mix = (a, b, t) => a + (b - a) * t;

  function draw(time) {
    const t = length ? Math.min(1, (time - start) / length) : 1;
    const paper = ground.map((c, i) => mix(groundFrom[i], c, Math.min(1, t * 2)));
    ctx.fillStyle = `rgb(${paper.join()})`;
    ctx.fillRect(0, 0, W, H);

    const shown = Math.max(0, Math.min(1, t * 2.5 - 1.3));
    ctx.strokeStyle = ink;
    (text.lines ?? []).forEach((line) => {
      ctx.globalAlpha = shown;
      ctx.lineWidth = line.wide ? 5 : 1.5;
      ctx.setLineDash(line.dash ? [6, 5] : []);
      ctx.beginPath();
      ctx.moveTo(line.x, line.y1);
      ctx.lineTo(line.x, line.y2);
      ctx.stroke();
    });

    dots.forEach((d) => {
      const k = ease(Math.max(0, Math.min(1, (t - d.delay) / 0.65)));
      const now = {};
      for (const key of ["x", "y", "s", "a", "turn"]) now[key] = mix(d.from[key], d.to[key], k);
      d.now = now;
      if (now.a < 0.02) return;
      ctx.globalAlpha = now.a;
      ctx.fillStyle = d.to.mark || (d.repeat && current !== "bronze") ? red : blue;
      ctx.save();
      ctx.translate(now.x, now.y);
      ctx.rotate(now.turn);
      ctx.fillRect(-now.s / 2, -now.s / 2, now.s, now.s);
      ctx.restore();
    });

    ctx.globalAlpha = shown;
    ctx.fillStyle = ink;
    text.forEach((item) => {
      const size = item.big ? (W < 700 ? 18 : 23) : W < 700 ? 14 : 15.5;
      ctx.font = `${item.big || item.bold ? 600 : 500} ${size}px Onest, sans-serif`;
      ctx.textAlign = item.align ?? "left";
      ctx.fillText(item.text, item.x, item.y);
    });
    ctx.globalAlpha = 1;
    frame = t < 1 ? requestAnimationFrame(draw) : 0;
  }

  function place(animate) {
    dots.forEach((d) => (d.to = null));
    text = layouts[current]((d, to) => (d.to = to));
    dots.forEach((d) => {
      d.to ??= gone(d);
      d.from = animate && d.now ? { ...d.now } : d.to;
    });
    length = animate && !calm.matches ? 1300 : 0;
    start = performance.now();
    cancelAnimationFrame(frame);
    draw(start);
  }

  function resize() {
    const ratio = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * ratio;
    canvas.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    groundFrom = ground;
    place(false);
  }

  function show(name) {
    current = name;
    groundFrom = ground;
    ground = colors[layerOf(name)];
    tip.hidden = true;
    if (W) place(true);
    canvas.setAttribute("aria-label", `Every square is one made-up company. ${text.map((item) => item.text).join(". ")}`);
  }

  /* ---------- Details of one square ---------- */

  canvas.addEventListener("pointermove", (event) => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    let best = null;
    let near = 14;
    dots.forEach((d) => {
      const distance = Math.hypot(d.now.x - x, d.now.y - y);
      if (d.now.a > 0.3 && distance < near) [best, near] = [d, distance];
    });
    tip.hidden = !best;
    if (!best) return;
    tip.textContent = `${best.name}, ${best.country}, ${best.industry}, ${best.employees.toLocaleString("en-US")} employees`;
    tip.style.left = `${Math.min(Math.max(best.now.x, 130), W - 130)}px`;
    tip.style.top = `${best.now.y}px`;
  });
  canvas.addEventListener("pointerleave", () => (tip.hidden = true));

  new ResizeObserver(resize).observe(canvas);
  document.fonts.ready.then(() => W && !frame && place(false));

  // The small chart at the top of the page uses the same companies.
  const counts = countries.map((country) => ({ country, count: of("country", country).length }));

  return { show, counts };
})();
