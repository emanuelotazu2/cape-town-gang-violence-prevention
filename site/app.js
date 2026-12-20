/* Dos miradas: interactions. No libraries. Content lives in index.html; this file only adds motion and the two small interactive figures. */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js-ready");

  /* ---------- back to portfolio (?desde=es|pt|en), same convention as the other projects ---------- */
  (function backLinks() {
    const HOME = { es: "https://emanuelotazu.com/", pt: "https://emanuelotazu.com/pt/", en: "https://emanuelotazu.com/en/" };
    const LABEL = { es: "Volver al portafolio", pt: "Voltar ao portfólio", en: "Back to portfolio" };
    const q = new URLSearchParams(location.search).get("desde");
    let lang = q && HOME[q] ? q : null;
    try { if (lang) sessionStorage.setItem("desde", lang); else lang = sessionStorage.getItem("desde"); } catch (e) { /* storage blocked */ }
    if (!HOME[lang]) lang = "es";
    let fromPortfolio = false;
    try { fromPortfolio = /^(www\.)?emanuelotazu\.com$/.test(new URL(document.referrer).hostname); } catch (e) { /* no referrer */ }
    document.querySelectorAll("[data-back]").forEach((a) => {
      a.href = HOME[lang];
      const s = a.querySelector("span:not(.arr)");
      if (s) s.textContent = LABEL[lang];
      a.addEventListener("click", (e) => {
        if (fromPortfolio && history.length > 1) { e.preventDefault(); history.back(); }
      });
    });
  })();

  const NS = "http://www.w3.org/2000/svg";
  const hasIO = "IntersectionObserver" in window;
  function el(tag, attrs, parent, text) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }

  /* ---------- 1. context graphic ---------- */
  (function contextChart() {
    const host = document.getElementById("ctx-chart");
    if (!host) return;
    const W = 600, H = 480;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: "100%", preserveAspectRatio: "xMidYMid meet" }, host);
    const layers = {};
    const layer = (name) => (layers[name] = el("g", { class: "ctx-layer off" }, svg));

    // claim + fluct: "70 %" with a question mark, then struck through
    const claim = layer("claim");
    el("text", { x: 250, y: 250, "text-anchor": "middle", class: "ctx-big" }, claim, "70 %");
    const q = el("text", { x: 470, y: 250, "text-anchor": "middle", class: "ctx-q" }, claim, "?");
    const strike = el("line", { x1: 90, y1: 236, x2: 90, y2: 236, class: "ctx-strike" }, claim);
    const cap = el("text", { x: 300, y: 320, "text-anchor": "middle", class: "ctx-lab" }, claim, "de los delitos de Cape Flats: una cifra muy repetida");
    const cap2 = el("text", { x: 300, y: 348, "text-anchor": "middle", class: "ctx-lab-b" }, claim, "");

    // waffle: 91 of 100
    const waf = layer("waffle");
    const cs = 30, gap = 5, ox = (W - (10 * cs + 9 * gap)) / 2, oy = 40;
    const cells = [];
    for (let i = 0; i < 100; i++) {
      const r = Math.floor(i / 10), c = i % 10;
      cells.push(el("rect", { x: ox + c * (cs + gap), y: oy + r * (cs + gap), width: cs, height: cs, class: "ctx-cell", fill: "var(--grid)" }, waf));
    }
    el("text", { x: W / 2, y: oy + 10 * (cs + gap) + 28, "text-anchor": "middle", class: "ctx-lab-b" }, waf, "91 de cada 100, racializados como “Coloured”");
    el("text", { x: W / 2, y: oy + 10 * (cs + gap) + 52, "text-anchor": "middle", class: "ctx-lab" }, waf, "Mitchells Plain · Ciudad del Cabo, 2011");

    // law timeline
    const law = layer("law");
    const tl = [
      { y: 1970, t: "RICO", s: "Estados Unidos" },
      { y: 1988, t: "Ley STEP", s: "California" },
      { y: 1998, t: "POCA, sección 4", s: "Sudáfrica" },
    ];
    const tx = (yr) => 80 + (yr - 1965) / (2003 - 1965) * 440;
    el("line", { x1: 60, y1: 240, x2: 540, y2: 240, class: "ctx-tl" }, law);
    const dots = tl.map((d, i) => {
      const x = tx(d.y), up = i % 2 === 0;
      el("line", { x1: x, y1: 240, x2: x, y2: up ? 190 : 290, stroke: "var(--hair)", "stroke-width": 1 }, law);
      el("text", { x, y: up ? 150 : 322, "text-anchor": "middle", class: "ctx-year" }, law, d.y);
      el("text", { x, y: up ? 172 : 344, "text-anchor": "middle", class: "ctx-lab-b" }, law, d.t);
      const sub = el("text", { x, y: up ? 190 : 362, "text-anchor": "middle", class: "ctx-lab" }, law, d.s);
      return el("circle", { cx: x, cy: 240, r: 9, class: "ctx-dot" + (i === 2 ? " on" : "") }, law);
    });

    // bars: 18 % vs 9 %
    const bars = layer("bars");
    const bx = 70, bw = 460, maxV = 20;
    const bdata = [
      { v: 18, l: "de la población carcelaria", fill: "var(--accent)" },
      { v: 9, l: "de la población del país (aprox.)", fill: "var(--ink-3)" },
    ];
    el("text", { x: bx, y: 120, class: "ctx-lab-b" }, bars, "Personas racializadas como “Coloured” en Sudáfrica");
    const brects = bdata.map((d, i) => {
      const y = 170 + i * 120;
      el("rect", { x: bx, y, width: bw, height: 46, fill: "var(--grid)" }, bars);
      const r = el("rect", { x: bx, y, width: 0, height: 46, fill: d.fill, class: "ctx-bar" }, bars);
      el("text", { x: bx, y: y + 84, class: "ctx-val" }, bars, `${d.v} %`);
      el("text", { x: bx + 84, y: y + 82, class: "ctx-lab" }, bars, d.l);
      return { r, w: (d.v / maxV) * bw };
    });
    el("text", { x: bx, y: 440, class: "ctx-lab" }, bars, "Fuente: Standing (2005), citado en el reporte.");

    // voices
    const voices = layer("voices");
    el("circle", { cx: 300, cy: 230, r: 170, class: "ctx-ring" }, voices);
    el("circle", { cx: 225, cy: 230, r: 62, class: "ctx-voice-l", opacity: .9 }, voices);
    el("circle", { cx: 375, cy: 230, r: 62, class: "ctx-voice-x", opacity: .9 }, voices);
    el("text", { x: 225, y: 335, "text-anchor": "middle", class: "ctx-lab-b" }, voices, "Líder comunitaria");
    el("text", { x: 375, y: 335, "text-anchor": "middle", class: "ctx-lab-b" }, voices, "Ex miembro");
    el("text", { x: 300, y: 438, "text-anchor": "middle", class: "ctx-lab" }, voices, "¿Qué piensan quienes viven el problema?");

    function show(mode) {
      const target = mode === "fluct" ? "claim" : mode;
      Object.keys(layers).forEach((k) => layers[k].classList.toggle("off", k !== target));
      const struck = mode === "fluct";
      strike.setAttribute("x2", struck ? 420 : 90);
      strike.style.transition = "all .6s";
      q.style.opacity = struck ? 0 : 1;
      q.style.transition = "opacity .4s";
      cap2.textContent = struck ? "La evidencia no la sostiene (Standing, 2005)" : "";
      cells.forEach((c, i) => c.setAttribute("fill", mode === "waffle" && i < 91 ? "var(--accent)" : "var(--grid)"));
      if (mode === "waffle") cells.forEach((c, i) => { c.style.transitionDelay = (i * 6) + "ms"; });
      brects.forEach((b) => b.r.setAttribute("width", mode === "bars" ? b.w : 0));
    }

    const steps = Array.from(document.querySelectorAll("#contexto .step"));
    let current = null;
    function activate(step) {
      if (step === current) return;
      current = step;
      steps.forEach((s) => s.classList.toggle("is-active", s === step));
      show(step.dataset.mode);
    }
    activate(steps[0]);
    if (hasIO) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) activate(e.target); });
      }, { rootMargin: "-45% 0px -45% 0px" });
      steps.forEach((s) => io.observe(s));
    } else {
      steps.forEach((s) => s.classList.add("is-active"));
    }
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
  (function roots() {
    const host = document.getElementById("roots-chart");
    if (!host) return;
    const S = 400, C = S / 2, R = 108;
    const svg = el("svg", { viewBox: `0 0 ${S} ${S}`, width: "100%", height: "100%" }, host);
    const defs = el("defs", {}, svg);
    el("path", { id: "ringpath", d: `M ${C - 172} ${C} A 172 172 0 1 1 ${C + 172} ${C}` }, defs);
    const ring = el("circle", { cx: C, cy: C, r: 182, class: "ring", "data-root": "police" }, svg);
    const rt = el("text", { class: "ring-t", dy: -10 }, svg);
    el("textPath", { href: "#ringpath", startOffset: "50%", "text-anchor": "middle" }, rt, "Desconfianza en la policía");
    const nodes = [
      { k: "edu", t: ["Educación"], a: -90, c: "var(--r-edu)" },
      { k: "job", t: ["Desempleo"], a: 30, c: "var(--r-job)" },
      { k: "ineq", t: ["Desigualdad", "de inversión"], a: 150, c: "var(--r-ineq)" },
    ].map((n) => ({ ...n, x: C + R * Math.cos(n.a * Math.PI / 180), y: C + R * Math.sin(n.a * Math.PI / 180) }));
    nodes.forEach((a, i) => {
      const b = nodes[(i + 1) % nodes.length];
      el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: "link" }, svg);
    });
    el("text", { x: C, y: C - 2, "text-anchor": "middle", class: "center-t" }, svg, "Violencia");
    el("text", { x: C, y: C + 17, "text-anchor": "middle", class: "center-t" }, svg, "de pandillas");
    const gs = nodes.map((n) => {
      const g = el("g", { class: "node", tabindex: 0, role: "button", "data-root": n.k, "aria-label": n.t.join(" ") }, svg);
      el("circle", { cx: n.x, cy: n.y, r: 54, fill: n.c }, g);
      n.t.forEach((line, i) => el("text", { x: n.x, y: n.y + 5 + (i - (n.t.length - 1) / 2) * 17, "text-anchor": "middle" }, g, line));
      return g;
    });
    const cards = Array.from(document.querySelectorAll(".root-card"));
    function select(k) {
      cards.forEach((c) => c.classList.toggle("is-on", c.dataset.root === k));
      gs.forEach((g) => { g.classList.toggle("on", g.dataset.root === k); g.classList.toggle("dim", k !== "police" && g.dataset.root !== k); });
      ring.classList.toggle("on", k === "police");
    }
    [...gs, ring].forEach((g) => {
      g.addEventListener("click", () => select(g.dataset.root));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(g.dataset.root); } });
    });
    cards.forEach((c) => c.addEventListener("click", () => select(c.dataset.root)));
    select("edu");
  })();

  /* ---------- 4. codebook (themes of the thematic analysis, as organized in the report) ---------- */
  (function codebook() {
    const grid = document.getElementById("codebook"), panel = document.getElementById("cb-panel");
    if (!grid || !panel) return;
    const CASES = [
      {
        cls: "l", name: "Caso 1 · Líder comunitaria",
        themes: [
          { t: "Comunidad", subs: ["Entorno", "Respeto negociado con las pandillas", "Impactos de género", "Territorio"], go: "tema-comunidad", pts: [
            "Todos en el barrio están conectados: los pandilleros también nacieron y crecieron ahí. La violencia se aprende en el entorno, y la pobreza es una circunstancia, no un rasgo de la gente.",
            "No aprueba lo que hacen las pandillas, pero describe un respeto mutuo con ellas.",
            "Según ella, chicas y varones se ven afectados de forma distinta: las chicas se involucran en robos sin violencia y los varones en actividades más violentas y riesgosas, y son los más afectados. El reporte aclara que esa mirada binaria refleja el contexto de la conversación.",
            "Los conflictos más fuertes aparecen cuando una pandilla entra al territorio de otra. Le preocupa que algunas compren casas por encima de su valor para ganar poder en la zona.",
          ] },
          { t: "Policía", subs: ["Policía estatal", "Policía comunitaria"], go: "tema-policia", pts: [
            "Desconfían de la comisaría local y buscan otras vías para denunciar que protejan su seguridad y su anonimato.",
            "Las madres intervienen cuando una pelea involucra a sus hijos, y una ronda vecinal de mujeres recorre el barrio de noche.",
          ] },
          { t: "Educación", subs: ["Educación inicial", "Medidas de seguridad", "Infraestructura", "Después de la secundaria"], go: "tema-educacion", pts: [
            "Valora un programa del gobierno con educadores que van a las casas a enseñar a los más chicos.",
            "Hay iniciativas para que los chicos lleguen seguros a la escuela, y las madres esperan en la puerta para alejarlos de las pandillas.",
            "Faltan escuelas, las aulas están sobrepobladas y no hay un centro juvenil como los de otras zonas.",
            "Terminar la secundaria no alcanza, y muchos salen a trabajar por necesidad. Propone formación y trabajo fuera de la cárcel.",
          ] },
          { t: "Desempleo", subs: ["Pandillas que dan trabajo", "Alternativas"], go: "tema-trabajo", pts: [
            "Con tanto desempleo, las pandillas atraen porque ofrecen ingresos, sobre todo en la venta de drogas dentro del barrio.",
            "El gobierno debería darles trabajo y algo que hacer; mencionó el ejército como ejemplo. Para ella, no todos en las pandillas son malos: les enseñaron a serlo.",
          ] },
        ],
      },
      {
        cls: "x", name: "Caso 2 · Ex miembro",
        themes: [
          { t: "Policía", subs: ["Unidad antipandillas y fuerzas de seguridad", "Cárcel"], go: "tema-policia", pts: [
            "Describe malos tratos de la unidad antipandillas y del ejército para obtener información. La policía municipal no golpea de esa forma, pero es ineficaz. También hay temor a los procesos judiciales.",
            "En la cárcel, las drogas entraban por los guardias, a quienes se llamaba “Masters” (amos), un término con carga colonial según el reporte. Propone “cortar el capital”, pero no colaboraría con la policía porque no garantiza protección.",
          ] },
          { t: "Vivir en la pandilla", subs: [], go: "tema-comunidad", pts: [
            "Habló de su paso por la pandilla y de cosas que hizo para ganar estatus, de las que no está orgulloso. Hoy ya no participa en actividades como la venta de drogas, y quiere ayudar a la comunidad.",
          ] },
          { t: "Pobreza", subs: [], go: "tema-trabajo", pts: [
            "Ve una maldición generacional que solo se rompe si intervienen el gobierno, las iglesias, las empresas y las organizaciones.",
            "Para él, el hambre es la principal fuente de la violencia. Se queja de que los pagos y las pensiones no llegan a tiempo, y siente que a las comunidades “Coloured” se les exigen las reglas con más rigor.",
          ] },
          { t: "Educación y religión", subs: [], go: "tema-educacion", pts: [
            "Propone talleres y actividades extraescolares para aprender a leer, escribir y trabajar con las manos.",
            "Las pandillas respetan a los grupos religiosos y no se meten con los chicos que participan en ellos.",
          ] },
        ],
      },
    ];
    const buttons = [];
    function open(ci, ti, btn) {
      const c = CASES[ci], th = c.themes[ti];
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      panel.className = "cb-panel " + c.cls;
      panel.innerHTML = "";
      const h = document.createElement("h5"); h.textContent = `${th.t} · ${c.name.split(" · ")[1]}`; panel.appendChild(h);
      const ul = document.createElement("ul");
      th.pts.forEach((p) => { const li = document.createElement("li"); li.textContent = p; ul.appendChild(li); });
      panel.appendChild(ul);
      const a = document.createElement("a"); a.href = "#" + th.go; a.textContent = "Ver en el relato →";
      const p = document.createElement("p"); p.style.marginTop = ".6em"; p.appendChild(a); panel.appendChild(p);
    }
    CASES.forEach((c, ci) => {
      const col = document.createElement("div"); col.className = "cb-col " + c.cls;
      const h = document.createElement("h4"); h.textContent = c.name; col.appendChild(h);
      const ol = document.createElement("ol");
      c.themes.forEach((th, ti) => {
        const li = document.createElement("li");
        const b = document.createElement("button"); b.type = "button"; b.className = "cb-btn"; b.setAttribute("aria-pressed", "false");
        b.textContent = `${ti + 1}. ${th.t}`;
        b.addEventListener("click", () => open(ci, ti, b));
        buttons.push(b); li.appendChild(b);
        if (th.subs.length) {
          const s = document.createElement("div"); s.className = "cb-sub";
          th.subs.forEach((x) => { const sp = document.createElement("span"); sp.textContent = x; s.appendChild(sp); });
          li.appendChild(s);
        }
        ol.appendChild(li);
      });
      col.appendChild(ol); grid.appendChild(col);
    });
    open(0, 0, buttons[0]);
  })();
})();
