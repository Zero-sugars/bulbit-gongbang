(() => {
  "use strict";

  const iconPaths = {
    brand: "M8 18h8m-7.3 3h6.6M8.5 15.7c0-1.4-.7-2.3-1.7-3.4a6.7 6.7 0 1 1 10.4 0c-1 1.1-1.7 2-1.7 3.4z M9 9.2l2 2.1 2-2.1 2 2.1m-3 0v4.3",
    sound: "M3 9h4l5-4v14l-5-4H3z M15.5 8.4a5.2 5.2 0 0 1 0 7.2 M18.4 5.5a9.1 9.1 0 0 1 0 13",
    muted: "M3 9h4l5-4v14l-5-4H3z M16 9l5.5 6m0-6-5.5 6",
    help: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M9.2 9.3a2.8 2.8 0 1 1 4.3 2.4c-1.3.7-1.6 1.1-1.6 2.3 M12 16.7v.15",
    diagram: "M5.5 7.4l10.2-2M6.1 9.2l2 7.3m2.5.9 6-9.8 M6.7 7.7a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0z M20.2 5.4a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0z M11 18.7a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0z",
    gauge: "M3 17.5v-3a9 9 0 0 1 18 0v3z M12 14.7l4.7-5.6 M5.5 13h1m1.1-4.3.8.7M12 7v1m5.4 5.1h1.1",
    hint: "M9 16.7c0-1.4-.4-2.2-1.5-3.5a5.9 5.9 0 1 1 9 0c-1.1 1.3-1.5 2.1-1.5 3.5z M10 20h4 M2 8H.8m22.4 0H22M4.3 2.6l1 1m13.4 0 1-1",
    bulb: "M8.2 15c-.3-1.2-1.1-1.9-1.8-3a6.5 6.5 0 1 1 11.2 0c-.7 1.1-1.5 1.8-1.8 3l-.3 1.4h-7z M9 19.2h6m-4.7 2.4h3.4 M10 9.5l2 2 2-2m-2 2v4.5",
    undo: "M8.3 4.8 3.5 9.7l4.8 4.8 M4 9.7h10.2a5.7 5.7 0 1 1 0 11.4h-3.1",
    restart: "M20.4 10a8.4 8.4 0 1 0 .1 4.8 M20.5 4.2v5.9h-5.9",
    check: "M4.5 12.3l4.8 4.8L19.8 6.9",
    close: "M5.8 5.8l12.4 12.4m0-12.4L5.8 18.2"
  };

  function icon(canvas, name = canvas.dataset.icon) {
    const size = 96;
    canvas.width = canvas.height = size;
    canvas.dataset.icon = name;
    const ctx = canvas.getContext("2d");
    ctx.scale(size / 24, size / 24);
    ctx.strokeStyle = getComputedStyle(canvas).color;
    ctx.lineWidth = name === "brand" ? 1.8 : 1.7;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.stroke(new Path2D(iconPaths[name]));
  }

  function circle(ctx, x, y, r, fill) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function stops(gradient, colors) {
    for (const [at, color] of colors) gradient.addColorStop(at, color);
    return gradient;
  }

  function arc(ctx, radius, start, end, color, width) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, start, end);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  const lampSkins = new Map();
  function paintLamp(canvas, lit) {
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (lampSkins.has(lit)) {
      ctx.drawImage(lampSkins.get(lit), 0, 0);
      return;
    }
    ctx.save();
    ctx.scale(256 / 112, 256 / 112);
    ctx.translate(56, 53);
    const metal = colors => stops(ctx.createLinearGradient(-36, -42, 36, 45), colors);
    ctx.shadowColor = "#060c0bd9"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 7;
    circle(ctx, 0, 2.7, 46.5, "#111714");
    ctx.shadowColor = "transparent"; ctx.shadowBlur = ctx.shadowOffsetY = 0;
    circle(ctx, 0, 0, 46.5, metal([[0, "#94a097"], [.23, "#4e5951"], [.59, "#262c28"], [.85, "#495046"], [1, "#1b211c"]]));
    circle(ctx, 0, 0, 43.5, metal([[0, "#131916"], [.45, "#363d34"], [1, "#74796a"]]));
    circle(ctx, 0, 0, 41.9, metal(lit
      ? [[0, "#efe3c1"], [.19, "#a49b7b"], [.39, "#605e4d"], [.64, "#a29a7f"], [.83, "#4b493c"], [1, "#b9ad89"]]
      : [[0, "#b7c3b8"], [.19, "#88958c"], [.39, "#48564e"], [.64, "#7d8b7e"], [.83, "#3a463c"], [1, "#9ba697"]]));

    // The cut grooves and opposing bevels give the metal collar a direction under the light.
    for (let i = 0; i < 80; i++) {
      const a = i * Math.PI / 40;
      const highlight = .13 + .16 * (1 + Math.cos(a + 1.8));
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 38.6, Math.sin(a) * 38.6);
      ctx.lineTo(Math.cos(a + .018) * 41.3, Math.sin(a + .018) * 41.3);
      ctx.strokeStyle = i % 2 ? "rgba(255,249,212," + highlight + ")" : "#242a24af";
      ctx.lineWidth = .72; ctx.stroke();
    }
    circle(ctx, 0, 0, 38.2, metal([[0, "#333b32"], [.44, "#181f19"], [.76, "#676c5b"], [1, "#c2c3a5"]]));
    circle(ctx, 0, 0, 35.9, metal(lit
      ? [[0, "#fff0c0"], [.24, "#b19762"], [.66, "#755e38"], [1, "#e1bf7d"]]
      : [[0, "#b7c1ae"], [.24, "#788475"], [.66, "#434e43"], [1, "#a7b198"]]));
    circle(ctx, 0, 0, 33.5, lit ? "#704d28" : "#1a241e");

    const glass = stops(ctx.createRadialGradient(-6, -9, 1, 0, 1, 34), lit
      ? [[0, "#fff2bd"], [.38, "#ffe2a0"], [.63, "#ffcd7c"], [.8, "#f8b257"], [.96, "#d28437"], [1, "#9f632b"]]
      : [[0, "#566459"], [.35, "#4a584e"], [.68, "#39473e"], [.87, "#2d3a32"], [1, "#1e2923"]]);
    circle(ctx, 0, 0, 31.8, glass);
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, 31.4, 0, 2 * Math.PI); ctx.clip();
    for (let x = -24; x <= 24; x += 4) {
      ctx.strokeStyle = lit ? "#fff0bd15" : "#c7d3bf09";
      ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x, -33);
      ctx.bezierCurveTo(x * 1.16, -9, x * 1.16, 12, x, 33); ctx.stroke();
    }
    // Two lead-in wires hold the coiled filament inside the glass.
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = lit ? "#9b72396b" : "#a6ae958c"; ctx.lineWidth = 1.45;
    ctx.stroke(new Path2D("M-5.5 30-9.6 16-13-3 M5.5 30 9.6 16 13-3"));
    ctx.strokeStyle = lit ? "#ffe6a99c" : "#c7cdb34f"; ctx.lineWidth = .85;
    ctx.stroke(new Path2D("M-7.3 30-11.2 15-14-2 M7.3 30 11.2 15 14-2"));
    const filament = new Path2D("M-13-3 -10 1.2 -6.3-5.5 -2.6 1.2 1.1-5.5 4.8 1.2 8.5-5.5 11.3-.7 13-3");
    ctx.strokeStyle = lit ? "#ffb53d" : "#c2c8ad8c"; ctx.lineWidth = lit ? 3.6 : 1.1;
    if (lit) { ctx.shadowColor = "#fff2ab"; ctx.shadowBlur = 14; }
    ctx.stroke(filament);
    if (lit) { ctx.shadowBlur = 4; ctx.strokeStyle = "#fffde0"; ctx.lineWidth = 1.8; ctx.stroke(filament); }
    ctx.shadowColor = "transparent"; ctx.shadowBlur = 0;
    const sheen = stops(ctx.createLinearGradient(-8, -30, 9, 9), [[0, lit ? "#fffbe894" : "#d8ead24d"], [1, "#ffffff00"]]);
    ctx.fillStyle = sheen; ctx.fill(new Path2D("M-27 0C-32-19-13-36 6-29c9 4 12 9 15 15C7-22-9-17-27 0Z"));
    arc(ctx, 26.8, 3.66, 4.30, lit ? "#fffcdfbf" : "#e3eee091", 2.35);
    arc(ctx, 27.5, 4.41, 4.70, lit ? "#fff8dbb8" : "#ced9c570", 1.2);
    arc(ctx, 28.2, .55, 1.40, lit ? "#ffdc8eb3" : "#becdb54a", .9);
    ctx.restore();
    arc(ctx, 44.5, 3.42, 4.72, "#e6e9d54f", .75);
    ctx.restore();
    lampSkins.set(lit, canvas);
  }

  const digitSegments = [
    "M3 1h17l2 2-3 2H5L2 2z", "M21 4l2-1v16l-2 2-2-2V6z", "M21 23l2 2v16l-3-2-1-2V26z",
    "M4 39h15l3 3-2 1H3l-2-1z", "M2 23l2 2v12l-3 4-1-1V25z", "M1 3l3 3v13l-2 2-2-2V4z", "M4 20h15l3 2-3 2H4l-3-2z"
  ].map(d => new Path2D(d));
  const digits = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];

  function readout(canvas, litCount, total) {
    const w = 183, h = 52;
    canvas.width = w * 3; canvas.height = h * 3;
    const ctx = canvas.getContext("2d"); ctx.scale(3, 3);
    function pair(value, x, bright) {
      const text = String(value).padStart(2, "0");
      for (let j = 0; j < text.length; j++) {
        ctx.save(); ctx.translate(x + j * 32 + 2, 4); ctx.transform(1, 0, -.045, 1, 2, 0);
        digitSegments.forEach((shape, i) => {
          const active = digits[Number(text[j])].includes("abcdefg"[i]);
          ctx.fillStyle = active ? (bright ? "#ffd182" : "#9ca991") : "#7580651c";
          ctx.shadowColor = bright && active ? "#ffb64b73" : "transparent"; ctx.shadowBlur = bright && active ? 9 : 0;
          ctx.fill(shape);
        });
        ctx.restore();
      }
    }
    pair(litCount, 2, true);
    ctx.strokeStyle = "#66705b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(84, 39); ctx.lineTo(95, 13); ctx.stroke();
    pair(total, 119, false);
  }

  function wirePoint(wire, t) {
    const u = 1 - t;
    return {
      x: u * u * wire.a.x + 2 * u * t * wire.c.x + t * t * wire.b.x,
      y: u * u * wire.a.y + 2 * u * t * wire.c.y + t * t * wire.b.y
    };
  }

  class Wiring {
    constructor(field, canvas) {
      this.field = field;
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.mask = 0;
      this.wires = [];
      this.frame = 0;
      this.motion = matchMedia("(prefers-reduced-motion: reduce)");
      this.observer = new ResizeObserver(() => this.layout());
      this.observer.observe(field);
    }

    install(level, buttons, mask) {
      this.stop();
      this.level = level; this.buttons = buttons; this.mask = mask;
      this.layout();
    }

    layout() {
      if (!this.level) return;
      const w = this.field.clientWidth, h = this.field.clientHeight;
      if (!w || !h) return;
      const size = this.buttons[0].offsetWidth;
      const xs = this.level.points.map(p => p[0]), ys = this.level.points.map(p => p[1]);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const scale = Math.min((w - size - 10) / (maxX - minX), (h - size - 29) / (maxY - minY));
      const points = this.level.points.map(([px, py], i) => {
        const x = w / 2 + (px - (minX + maxX) / 2) * scale;
        const y = h / 2 - 7 + (py - (minY + maxY) / 2) * scale;
        this.buttons[i].style.left = x + "px"; this.buttons[i].style.top = y + "px";
        return { x, y };
      });
      this.wires = this.level.links.map(([from, to], i) => {
        const a = points[from], b = points[to], dx = b.x - a.x, dy = b.y - a.y;
        const bend = i % 2 ? .024 : -.028;
        return { from, to, a, b, c: { x: (a.x + b.x) / 2 - dy * bend, y: (a.y + b.y) / 2 + dx * bend } };
      });
      const ratio = Math.min(window.devicePixelRatio || 1, 3);
      this.canvas.width = Math.round(w * ratio); this.canvas.height = Math.round(h * ratio);
      this.ctx.setTransform(this.canvas.width / w, 0, 0, this.canvas.height / h, 0, 0);
      this.draw();
    }

    draw(pulse = null) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.field.clientWidth, this.field.clientHeight);
      ctx.lineCap = ctx.lineJoin = "round";
      for (const wire of this.wires) {
        const { from, to, a, b, c } = wire;
        const fromOn = Boolean(this.mask & (1 << from)), toOn = Boolean(this.mask & (1 << to));
        const hot = fromOn && toOn;
        const line = new Path2D();
        line.moveTo(a.x, a.y); line.quadraticCurveTo(c.x, c.y, b.x, b.y);
        ctx.save(); ctx.translate(0, 2.2); ctx.strokeStyle = "#0c1511a8"; ctx.lineWidth = 6.4; ctx.stroke(line); ctx.restore();
        ctx.lineWidth = 5.6; ctx.strokeStyle = "#121c17"; ctx.stroke(line);
        const color = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        color.addColorStop(0, fromOn ? "#dbab65" : "#788779");
        color.addColorStop(.38, hot ? "#deb878" : "#819181");
        color.addColorStop(.62, hot ? "#dfb773" : "#819181");
        color.addColorStop(1, toOn ? "#dbab65" : "#788779");
        ctx.lineWidth = 3.3; ctx.strokeStyle = color; ctx.stroke(line);
        ctx.save(); ctx.translate(0, -.65); ctx.strokeStyle = hot ? "#ffde9c85" : "#bbc6b856"; ctx.lineWidth = .85; ctx.stroke(line); ctx.restore();
        if (pulse && (from === pulse.index || to === pulse.index)) {
          const t = from === pulse.index ? pulse.progress : 1 - pulse.progress;
          const head = wirePoint(wire, t);
          const tail = wirePoint(wire, from === pulse.index ? Math.max(0, t - .12) : Math.min(1, t + .12));
          ctx.save(); ctx.strokeStyle = "#ffe4a5"; ctx.lineWidth = 3.5; ctx.shadowColor = "#ffbb56"; ctx.shadowBlur = 8;
          ctx.beginPath(); ctx.moveTo(tail.x, tail.y); ctx.lineTo(head.x, head.y); ctx.stroke();
          circle(ctx, head.x, head.y, 2.8, "#fff2c0"); ctx.restore();
        }
      }
    }

    stop() { cancelAnimationFrame(this.frame); this.frame = 0; }
    show(mask) { this.stop(); this.mask = mask; this.draw(); }
    transmit(index, fromMask, toMask, onArrival) {
      this.stop();
      if (this.motion.matches) { this.show(toMask); onArrival(); return; }
      this.mask = fromMask;
      const start = performance.now();
      const tick = now => {
        const progress = Math.min(1, Math.max(0, (now - start) / 230));
        if (progress < 1) { this.draw({ index, progress }); this.frame = requestAnimationFrame(tick); }
        else { this.show(toMask); onArrival(); }
      };
      tick(start);
    }
  }

  window.LampInstruments = { icon, paintLamp, readout, Wiring };
})();
