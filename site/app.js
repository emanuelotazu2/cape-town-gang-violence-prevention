/* Dos miradas: interactions. No libraries.
   Texts live in i18n/{es,pt,en}.json; index.html carries the Spanish version, tagged with data-i18n keys.
   The language comes from ?desde=es|pt|en (the same parameter the portfolio uses), then from this tab's last choice, then Spanish. */
(function () {
  "use strict";
  const root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js-ready");

  const LANGS = ["es", "pt", "en"];
  const HOME = { es: "https://emanuelotazu.com/", pt: "https://emanuelotazu.com/pt/", en: "https://emanuelotazu.com/en/" };
  const NS = "http://www.w3.org/2000/svg";
  const hasIO = "IntersectionObserver" in window;
  function el(tag, attrs, parent, text) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }

  /* ---------- language ---------- */
  function initialLang() {
    const q = new URLSearchParams(location.search).get("desde");
    if (LANGS.includes(q)) return q;
    try { const s = sessionStorage.getItem("desde"); if (LANGS.includes(s)) return s; } catch (e) { /* storage blocked */ }
    return "es";
  }
  let lang = initialLang();
  const cache = {};
  function load(l) {
    if (!cache[l]) {
      cache[l] = fetch(`i18n/${l}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
      cache[l].catch(() => { delete cache[l]; });
    }
    return cache[l];
  }

  // "Back to portfolio" is a plain link (no history.back()): to this project's card on the home page,
  // or in "All projects" when the portfolio sent ?pag=todos. The portfolio adds the #cape-town anchor.
  const fromArchive = new URLSearchParams(location.search).get("pag") === "todos";
  function backHref(l) { return HOME[l] + (fromArchive ? "archive.html" : "") + "#cape-town"; }
  function updateBack() { document.querySelectorAll("[data-back]").forEach((a) => { a.href = backHref(lang); }); }
  updateBack();

  function setMeta(sel, v) { const m = document.querySelector(sel); if (m && v) m.setAttribute("content", v); }

  function apply(d) {
    root.lang = d.meta.lang;
    document.title = d.meta.title;
    setMeta('meta[name="description"]', d.meta.description);
    setMeta('meta[property="og:title"]', d.meta.ogTitle);
    setMeta('meta[property="og:description"]', d.meta.ogDescription);
    setMeta('meta[property="og:locale"]', d.meta.ogLocale);
    setMeta('meta[property="og:image:alt"]', d.meta.ogImageAlt);
    document.querySelectorAll("[data-i18n]").forEach((n) => {
      const v = d.html[n.dataset.i18n];
      if (v != null && n.innerHTML !== v) n.innerHTML = v;
    });
    document.querySelectorAll("[data-i18n-attr]").forEach((n) => {
      const [attr, key] = n.dataset.i18nAttr.split(":");
      if (d.attr[key] != null) n.setAttribute(attr, d.attr[key]);
    });
    document.querySelectorAll("[data-back]").forEach((a) => {
      a.href = backHref(lang);
      const s = a.querySelector("span:not(.arr)");
      if (s) s.textContent = d.js.back;
    });
    document.querySelectorAll(".lang-switch").forEach((g) => {
      g.setAttribute("aria-label", d.js.langLabel);
      g.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    });
    ctx.render(d.js.ctx);
    roots.render(d.js.roots);
    codebook.render(d.js.codebook);
  }

  function setLang(l, first) {
    lang = l;
    try { sessionStorage.setItem("desde", l); } catch (e) { /* storage blocked */ }
    if (!first) {
      const u = new URL(location.href);
      u.searchParams.set("desde", l);
      history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    }
    updateBack();
    return load(l).then(apply)
      .catch(() => { /* keep the page as served (Spanish) */ })
      .finally(() => {
        root.classList.remove("i18n-wait");
        // a shared link to a chapter (#contexto, #tema-policia…): land there once the text is in place
        if (first && location.hash.length > 1) {
          const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
          if (t) requestAnimationFrame(() => t.scrollIntoView({ behavior: "instant", block: "start" }));
        }
      });
  }

  document.querySelectorAll(".lang-switch button").forEach((b) => {
    b.addEventListener("click", () => { if (b.dataset.lang !== lang) setLang(b.dataset.lang); });
  });

  /* ---------- 1. context graphic ---------- */
  const ctx = (function () {
    const host = document.getElementById("ctx-chart");
    const steps = Array.from(document.querySelectorAll("#contexto .step"));
    let show = () => {}, mode = steps[0] ? steps[0].dataset.mode : "claim", current = null;
    const W = 600, H = 480;

    function render(t) {
      if (!host) return;
      host.innerHTML = "";
      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: "100%", preserveAspectRatio: "xMidYMid meet" }, host);
      const layers = {};
      const layer = (name) => (layers[name] = el("g", { class: "ctx-layer off" }, svg));

      // claim + fluct: "70 %" with a question mark, then struck through
      const claim = layer("claim");
      el("text", { x: 250, y: 250, "text-anchor": "middle", class: "ctx-big" }, claim, t.big);
      const q = el("text", { x: 470, y: 250, "text-anchor": "middle", class: "ctx-q" }, claim, "?");
      const strike = el("line", { x1: 90, y1: 236, x2: 90, y2: 236, class: "ctx-strike" }, claim);
      el("text", { x: 300, y: 320, "text-anchor": "middle", class: "ctx-lab" }, claim, t.claimCap);
      const cap2 = el("text", { x: 300, y: 348, "text-anchor": "middle", class: "ctx-lab-b" }, claim, "");

      // waffle: 91 of 100
      const waf = layer("waffle");
      const cs = 30, gap = 5, ox = (W - (10 * cs + 9 * gap)) / 2, oy = 40;
      const cells = [];
      for (let i = 0; i < 100; i++) {
        const r = Math.floor(i / 10), c = i % 10;
        cells.push(el("rect", { x: ox + c * (cs + gap), y: oy + r * (cs + gap), width: cs, height: cs, class: "ctx-cell", fill: "var(--grid)" }, waf));
      }
      el("text", { x: W / 2, y: oy + 10 * (cs + gap) + 28, "text-anchor": "middle", class: "ctx-lab-b" }, waf, t.waffle1);
      el("text", { x: W / 2, y: oy + 10 * (cs + gap) + 52, "text-anchor": "middle", class: "ctx-lab" }, waf, t.waffle2);

      // law timeline
      const law = layer("law");
      const years = [1970, 1988, 1998];
      const tx = (yr) => 80 + (yr - 1965) / (2003 - 1965) * 440;
      el("line", { x1: 60, y1: 240, x2: 540, y2: 240, class: "ctx-tl" }, law);
      years.forEach((yr, i) => {
        const x = tx(yr), up = i % 2 === 0, d = t.law[i];
        el("line", { x1: x, y1: 240, x2: x, y2: up ? 190 : 290, stroke: "var(--hair)", "stroke-width": 1 }, law);
        el("text", { x, y: up ? 150 : 322, "text-anchor": "middle", class: "ctx-year" }, law, yr);
        el("text", { x, y: up ? 172 : 344, "text-anchor": "middle", class: "ctx-lab-b" }, law, d.t);
        el("text", { x, y: up ? 190 : 362, "text-anchor": "middle", class: "ctx-lab" }, law, d.s);
        el("circle", { cx: x, cy: 240, r: 9, class: "ctx-dot" + (i === 2 ? " on" : "") }, law);
      });

      // bars: 18 % vs 9 %
      const bars = layer("bars");
      const bx = 70, bw = 460, maxV = 20;
      const bdata = [
        { v: 18, l: t.bar1, fill: "var(--accent)" },
        { v: 9, l: t.bar2, fill: "var(--ink-3)" },
      ];
      el("text", { x: bx, y: 120, class: "ctx-lab-b" }, bars, t.barsTitle);
      const brects = bdata.map((d, i) => {
        const y = 170 + i * 120;
        el("rect", { x: bx, y, width: bw, height: 46, fill: "var(--grid)" }, bars);
        const r = el("rect", { x: bx, y, width: 0, height: 46, fill: d.fill, class: "ctx-bar" }, bars);
        el("text", { x: bx, y: y + 84, class: "ctx-val" }, bars, t.pct.replace("{v}", d.v));
        el("text", { x: bx + 84, y: y + 82, class: "ctx-lab" }, bars, d.l);
        return { r, w: (d.v / maxV) * bw };
      });
      el("text", { x: bx, y: 440, class: "ctx-lab" }, bars, t.barsSource);

      // voices
      const voices = layer("voices");
      el("circle", { cx: 300, cy: 230, r: 170, class: "ctx-ring" }, voices);
      el("circle", { cx: 225, cy: 230, r: 62, class: "ctx-voice-l", opacity: .9 }, voices);
      el("circle", { cx: 375, cy: 230, r: 62, class: "ctx-voice-x", opacity: .9 }, voices);
      el("text", { x: 225, y: 335, "text-anchor": "middle", class: "ctx-lab-b" }, voices, t.voiceL);
      el("text", { x: 375, y: 335, "text-anchor": "middle", class: "ctx-lab-b" }, voices, t.voiceX);
      el("text", { x: 300, y: 438, "text-anchor": "middle", class: "ctx-lab" }, voices, t.voicesQ);

      show = function (m) {
        mode = m;
        const target = m === "fluct" ? "claim" : m;
        Object.keys(layers).forEach((k) => layers[k].classList.toggle("off", k !== target));
        const struck = m === "fluct";
        strike.setAttribute("x2", struck ? 420 : 90);
        strike.style.transition = "all .6s";
        q.style.opacity = struck ? 0 : 1;
        q.style.transition = "opacity .4s";
        cap2.textContent = struck ? t.claimStruck : "";
        cells.forEach((c, i) => c.setAttribute("fill", m === "waffle" && i < 91 ? "var(--accent)" : "var(--grid)"));
        if (m === "waffle") cells.forEach((c, i) => { c.style.transitionDelay = (i * 6) + "ms"; });
        brects.forEach((b) => b.r.setAttribute("width", m === "bars" ? b.w : 0));
      };
      show(mode);
    }

    function activate(step) {
      if (step === current) return;
      current = step;
      steps.forEach((s) => s.classList.toggle("is-active", s === step));
      show(step.dataset.mode);
    }
    if (steps.length) {
      activate(steps[0]);
      if (hasIO) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((e) => { if (e.isIntersecting) activate(e.target); });
        }, { rootMargin: "-45% 0px -45% 0px" });
        steps.forEach((s) => io.observe(s));
      } else {
        steps.forEach((s) => s.classList.add("is-active"));
      }
    }
    return { render };
  })();

  /* ---------- 2. themes: reveal voices + highlight the sticky theme bar ---------- */
  (function themes() {
    const voices = document.querySelectorAll(".voice");
    const links = Array.from(document.querySelectorAll(".theme-bar a"));
    if (!hasIO) { voices.forEach((v) => v.classList.add("in")); return; }
    const rio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    voices.forEach((v) => rio.observe(v));

    const bar = document.querySelector(".theme-bar-in");
    const tio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => {
          const on = a.getAttribute("href") === "#" + e.target.id;
          a.classList.toggle("on", on);
          if (on && bar) bar.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
        });
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    document.querySelectorAll(".theme").forEach((t) => tio.observe(t));
  })();

  /* ---------- 3. roots diagram ---------- */
  const roots = (function () {
    const host = document.getElementById("roots-chart");
    const cards = Array.from(document.querySelectorAll(".root-card"));
    let gs = [], ring = null, selected = "edu";
    function select(k) {
      selected = k;
      cards.forEach((c) => c.classList.toggle("is-on", c.dataset.root === k));
      gs.forEach((g) => { g.classList.toggle("on", g.dataset.root === k); g.classList.toggle("dim", k !== "police" && g.dataset.root !== k); });
      if (ring) ring.classList.toggle("on", k === "police");
    }
    cards.forEach((c) => c.addEventListener("click", () => select(c.dataset.root)));

    function render(t) {
      if (!host) return;
      host.innerHTML = "";
      const S = 400, C = S / 2, R = 108;
      const svg = el("svg", { viewBox: `0 0 ${S} ${S}`, width: "100%", height: "100%" }, host);
      const defs = el("defs", {}, svg);
      el("path", { id: "ringpath", d: `M ${C - 172} ${C} A 172 172 0 1 1 ${C + 172} ${C}` }, defs);
      ring = el("circle", { cx: C, cy: C, r: 182, class: "ring", "data-root": "police" }, svg);
      const rt = el("text", { class: "ring-t", dy: -10 }, svg);
      el("textPath", { href: "#ringpath", startOffset: "50%", "text-anchor": "middle" }, rt, t.ring);
      const nodes = [
        { k: "edu", a: -90, c: "var(--r-edu)" },
        { k: "job", a: 30, c: "var(--r-job)" },
        { k: "ineq", a: 150, c: "var(--r-ineq)" },
      ].map((n) => ({ ...n, t: t[n.k], x: C + R * Math.cos(n.a * Math.PI / 180), y: C + R * Math.sin(n.a * Math.PI / 180) }));
      nodes.forEach((a, i) => {
        const b = nodes[(i + 1) % nodes.length];
        el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: "link" }, svg);
      });
      el("text", { x: C, y: C - 2, "text-anchor": "middle", class: "center-t" }, svg, t.center[0]);
      el("text", { x: C, y: C + 17, "text-anchor": "middle", class: "center-t" }, svg, t.center[1]);
      gs = nodes.map((n) => {
        const g = el("g", { class: "node", tabindex: 0, role: "button", "data-root": n.k, "aria-label": n.t.join(" ") }, svg);
        el("circle", { cx: n.x, cy: n.y, r: 54, fill: n.c }, g);
        n.t.forEach((line, i) => el("text", { x: n.x, y: n.y + 5 + (i - (n.t.length - 1) / 2) * 17, "text-anchor": "middle" }, g, line));
        return g;
      });
      [...gs, ring].forEach((g) => {
        g.addEventListener("click", () => select(g.dataset.root));
        g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(g.dataset.root); } });
      });
      select(selected);
    }
    return { render };
  })();

  /* ---------- 4. codebook (themes of the thematic analysis, as organized in the report) ---------- */
  const codebook = (function () {
    const grid = document.getElementById("codebook"), panel = document.getElementById("cb-panel");
    // where each theme sits in the story; the texts come from the language file, in the same order
    const GO = [
      ["tema-comunidad", "tema-policia", "tema-educacion", "tema-trabajo"],
      ["tema-policia", "tema-comunidad", "tema-trabajo", "tema-educacion"],
    ];
    const CLS = ["l", "x"];
    let openAt = [0, 0];

    function render(t) {
      if (!grid || !panel) return;
      grid.innerHTML = "";
      const buttons = [];
      function open(ci, ti) {
        openAt = [ci, ti];
        const c = t.cases[ci], th = c.themes[ti];
        buttons.forEach((x) => x.b.setAttribute("aria-pressed", String(x.ci === ci && x.ti === ti)));
        panel.className = "cb-panel " + CLS[ci];
        panel.innerHTML = "";
        const h = document.createElement("h5"); h.textContent = `${th.t} · ${c.name.split(" · ")[1]}`; panel.appendChild(h);
        const ul = document.createElement("ul");
        th.pts.forEach((p) => { const li = document.createElement("li"); li.textContent = p; ul.appendChild(li); });
        panel.appendChild(ul);
        const a = document.createElement("a"); a.href = "#" + GO[ci][ti]; a.textContent = t.see;
        const p = document.createElement("p"); p.style.marginTop = ".6em"; p.appendChild(a); panel.appendChild(p);
      }
      t.cases.forEach((c, ci) => {
        const col = document.createElement("div"); col.className = "cb-col " + CLS[ci];
        const h = document.createElement("h4"); h.textContent = c.name; col.appendChild(h);
        const ol = document.createElement("ol");
        c.themes.forEach((th, ti) => {
          const li = document.createElement("li");
          const b = document.createElement("button"); b.type = "button"; b.className = "cb-btn"; b.setAttribute("aria-pressed", "false");
          b.textContent = `${ti + 1}. ${th.t}`;
          b.addEventListener("click", () => open(ci, ti));
          buttons.push({ b, ci, ti });
          li.appendChild(b);
          if (th.subs.length) {
            const s = document.createElement("div"); s.className = "cb-sub";
            th.subs.forEach((x) => { const sp = document.createElement("span"); sp.textContent = x; s.appendChild(sp); });
            li.appendChild(s);
          }
          ol.appendChild(li);
        });
        col.appendChild(ol); grid.appendChild(col);
      });
      open(openAt[0], openAt[1]);
    }
    return { render };
  })();

  setLang(lang, true);
  /* ---------- page index ---------- */
  const toc = document.getElementById("toc");
  if (toc) {
    const btn = toc.querySelector(".toc-btn");
    const links = [...toc.querySelectorAll(".toc-list a")];
    const secs = links.map((a) => document.getElementById(a.hash.slice(1)));
    const bar = document.querySelector(".toc-progress i");
    const isOpen = () => toc.classList.contains("open");
    function close(refocus) {
      toc.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      if (refocus) btn.focus();
    }
    btn.addEventListener("click", () => {
      if (isOpen()) return close(false);
      toc.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
      (links.find((a) => a.hasAttribute("aria-current")) || links[0]).focus();
    });
    links.forEach((a) => a.addEventListener("click", () => close(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) close(true); });
    document.addEventListener("click", (e) => { if (isOpen() && !toc.contains(e.target)) close(false); });
    let queued = false;
    function update() {
      queued = false;
      const line = innerHeight * 0.35;
      let cur = 0;
      secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= line) cur = i; });
      links.forEach((a, i) => { if (i === cur) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    }
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    update();
  }
})();
