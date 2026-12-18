/* Shared behaviour + renderers. Content lives in js/data/*.js — you normally don't edit this file. */
(function () {
  const P = window.PERSONAL, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PH = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#1a212b"/><path d="M250 380l90-110 70 80 50-60 90 90z" fill="#2c3644"/><circle cx="330" cy="240" r="26" fill="#2c3644"/><text x="400" y="470" font-family="Arial" font-size="26" fill="#7f8b9c" text-anchor="middle">Image placeholder</text></svg>');
  window.__PH = PH;
  const img = (src, alt, cls = "") => `<img class="${cls}" src="${esc(src || PH)}" alt="${esc(alt)}" loading="lazy" onerror="this.onerror=null;this.src=window.__PH">`;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmtDate = d => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d || ""); if (!m) return d || ""; return new Date(+m[1], +m[2] - 1, +(m[3] || 1)).toLocaleDateString("en-GB", { month: "short", year: "numeric", ...(m[3] ? { day: "numeric" } : {}) }); };
  const tagList = a => `<div class="tags">${(a || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>`;

  /* ---------- header / footer ---------- */
  const NAV = [["Home","index.html"],["About","about.html"],["Skills","index.html#skills"],["Experience","about.html#experience"],["Qualifications","qualifications.html"],["Certifications","qualifications.html#certifications"],["Projects","projects.html"],["Extracurricular","about.html#hobbies"]];
  const file = location.pathname.split("/").pop() || "index.html";
  $("#site-header").innerHTML = `<div class="container bar">
    <a class="logo" href="index.html" aria-label="Home"><b>${esc(P.initials)}</b><span>${esc(P.name)}</span></a>
    <nav class="nav" id="nav" aria-label="Main"><ul>${NAV.map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul></nav>
    <div class="actions">
      <a class="btn primary sm" href="contact.html${file === "contact.html" ? "" : ""}">Contact</a>
      <button class="icon-btn" id="theme" aria-label="Toggle light or dark theme"><i data-lucide="sun-moon"></i></button>
      <button class="icon-btn menu-btn" id="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav"><i data-lucide="menu"></i></button>
    </div></div>`;
  $("#site-footer").innerHTML = `<div class="container foot"><div><strong>${esc(P.name)}</strong><br>${esc(P.location)}</div>
    <nav aria-label="Footer"><a href="index.html">Home</a><a href="projects.html">Projects</a><a href="qualifications.html">Qualifications</a><a href="contact.html">Contact</a><a href="${esc(P.github)}" target="_blank" rel="noopener">GitHub</a><a href="${esc(P.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></nav></div>`;

  const nav = $("#nav"), menu = $("#menu");
  menu.onclick = () => { const o = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", o); };
  nav.addEventListener("click", e => { if (e.target.closest("a")) { nav.classList.remove("open"); menu.setAttribute("aria-expanded", false); } });
  $("#theme").onclick = () => { const r = document.documentElement, t = r.dataset.theme === "dark" ? "light" : "dark"; r.dataset.theme = t; try { localStorage.setItem("theme", t); } catch (e) {} };

  /* cursor glow is decorative and only enabled for precise, non-touch pointers */
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.body.insertAdjacentHTML("beforeend", '<div class="cursor-glow" aria-hidden="true"></div><div class="cursor-ring" aria-hidden="true"></div>');
    const glow = $(".cursor-glow"), ring = $(".cursor-ring");
    let targetX = -100, targetY = -100, x = targetX, y = targetY, frame = 0;
    const animateCursor = () => {
      x += (targetX - x) * .22;
      y += (targetY - y) * .22;
      glow.style.transform = `translate3d(${x - 120}px,${y - 120}px,0)`;
      ring.style.transform = `translate3d(${x - 16}px,${y - 16}px,0)`;
      if (Math.abs(targetX - x) > .5 || Math.abs(targetY - y) > .5) frame = requestAnimationFrame(animateCursor);
      else frame = 0;
    };
    addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
      glow.classList.add("visible");
      ring.classList.add("visible");
      if (!frame) frame = requestAnimationFrame(animateCursor);
    }, { passive: true });
    addEventListener("pointerout", e => {
      if (!e.relatedTarget) {
        glow.classList.remove("visible");
        ring.classList.remove("visible");
      }
    });
    document.addEventListener("pointerover", e => {
      if (e.target.closest("a, button, [role=button]")) ring.classList.add("interactive");
    });
    document.addEventListener("pointerout", e => {
      if (e.target.closest("a, button, [role=button]") && !(e.relatedTarget && e.relatedTarget.closest("a, button, [role=button]"))) ring.classList.remove("interactive");
    });
  }

  /* active nav: page match, plus section match when a nav link points at it */
  const hashes = new Set(NAV.filter(n => n[1].includes("#")).map(n => n[1]));
  const setActive = id => $$(".nav a").forEach(a => { const [f, h] = a.getAttribute("href").split("#"); const on = f === file && (id ? h === id : !h); a.classList.toggle("active", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  setActive("");
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(hashes.has(file + "#" + e.target.id) ? e.target.id : ""); }), { rootMargin: "-40% 0px -55% 0px" });
  $$("main section[id]").forEach(s => spy.observe(s));

  /* progress + back to top */
  const bar = $("#progress"), top = $("#to-top");
  addEventListener("scroll", () => { const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1) * 100) + "%"; top.hidden = h.scrollTop < 600; }, { passive: true });
  top.onclick = () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });

  /* bind personal data */
  $$("[data-p]").forEach(el => el.textContent = P[el.dataset.p]);
  $$("[data-p-href]").forEach(el => { const k = el.dataset.pHref; el.href = k === "mailto" ? "mailto:" + P.email : P[k]; });
  $$("[data-p-img]").forEach(el => { el.src = P[el.dataset.pImg]; el.onerror = () => { el.onerror = null; el.src = PH; }; });

  /* ---------- modal ---------- */
  const modal = $("#modal"), mbody = $("#modal-body");
  const open = html => { mbody.innerHTML = html; modal.showModal(); window.lucide && lucide.createIcons(); };
  $(".modal-close").onclick = () => modal.close();
  modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });

  /* ---------- sections ---------- */
  const mount = (id, fn) => { const el = $("#" + id); if (el) fn(el); };
  const aos = (i) => `data-aos="fade-up" data-aos-delay="${Math.min(i, 3) * 60}"`;

  mount("value-grid", el => el.innerHTML = P.value.map(([ic, t, d], i) => `<div class="card" ${aos(i)}><div class="ic"><i data-lucide="${ic}"></i></div><h3>${esc(t)}</h3><p class="muted small">${esc(d)}</p></div>`).join(""));
  mount("about-text", el => el.innerHTML = P.about.map(p => `<p>${esc(p)}</p>`).join(""));
  mount("highlights", el => el.innerHTML = P.highlights.map(([ic, t, d], i) => `<div class="card" ${aos(i)}><div class="ic"><i data-lucide="${ic}"></i></div><h3>${esc(t)}</h3><p class="muted small">${esc(d)}</p></div>`).join(""));

  mount("skills-grid", el => el.innerHTML = SKILLS.map((c, i) => `<div class="card" ${aos(i)}><h3><i data-lucide="${c.icon}"></i>${esc(c.category)}</h3><div class="tags">${c.items.map(s => typeof s === "string" ? `<span class="tag">${esc(s)}</span>` : `<span class="tag ${s.learning ? "learning" : ""}">${esc(s.name)}${s.learning ? " (learning)" : ""}</span>`).join("")}</div></div>`).join(""));

  mount("exp-list", el => el.innerHTML = EXPERIENCE.map((x, i) => `<article class="card exp ${x.current ? "current" : ""}" ${aos(i)}>
    <div class="exp-top"><div class="logo-sq">${x.logo ? img(x.logo, x.company + " logo") : esc(x.company.split(/\s+/).map(w => w[0]).join("").slice(0, 2))}</div>
    <div><h3>${esc(x.position)}</h3><div class="muted small">${esc(x.company)}</div></div>${x.current ? '<span class="badge">Current</span>' : ""}<span class="meta">${esc(x.period)}</span></div>
    <ul>${x.responsibilities.map(r => `<li>${esc(r)}</li>`).join("")}</ul>${tagList(x.technologies)}</article>`).join(""));

  mount("hobby-grid", el => {
    el.innerHTML = HOBBIES.map((h, i) => {
      const achievements = h.achievements || [];
      return `<article class="card hcard" ${aos(i)} data-hobby="${i}">
        <div class="im">${img(h.image, h.title)}</div>
        <div>
          <h3>${esc(h.title)}</h3>
          <p class="muted small">${esc(h.description)}</p>
          ${achievements.length ? `<button class="btn sm h-achievements" type="button" data-hobby-view="${i}"><i data-lucide="award"></i>View achievements (${achievements.length})</button>` : ""}
        </div>
      </article>`;
    }).join("");
    el.querySelectorAll("[data-hobby-view]").forEach(button => button.addEventListener("click", () => {
      const h = HOBBIES[+button.dataset.hobbyView];
      const achievements = h.achievements || [];
      open(`<div class="achievement-view">
        <h2>${esc(h.title)} achievements</h2>
        <div class="achievement-grid">
          ${achievements.map(a => `<article class="achievement-card">
            ${a.image ? img(a.image, `${a.title || h.title} achievement`) : ""}
            <div>
              <h3>${esc(a.title || h.title)}</h3>
              ${a.year ? `<p class="muted small">${esc(a.year)}</p>` : ""}
              ${a.pdf ? `<a class="btn sm" href="${esc(a.pdf)}" target="_blank" rel="noopener"><i data-lucide="file-text"></i>View certificate</a>` : ""}
              ${a.image ? `<a class="btn sm" href="${esc(a.image)}" download><i data-lucide="download"></i>Download image</a>` : ""}
            </div>
          </article>`).join("")}
        </div>
      </div>`);
    }));
  });

  mount("edu", el => { const e = EDUCATION; el.innerHTML = `<div class="edu card" data-aos="fade-up"><div><h2>${esc(e.title)}</h2><p class="muted">${esc(e.institution)}<br>${esc(e.delivery)}</p>
    <dl class="kv"><dt>Completed</dt><dd>${esc(e.year)}</dd><dt>GPA</dt><dd>${esc(e.gpa)}</dd></dl>
    <div class="btn-row">${e.image ? `<button class="btn" id="grad-view"><i data-lucide="maximize-2"></i>View graduation photo</button>` : ""}${e.transcript ? `<a class="btn" href="${esc(e.transcript)}" target="_blank" rel="noopener"><i data-lucide="file-text"></i>Transcript</a><a class="btn" href="${esc(e.transcript)}" download><i data-lucide="download"></i>Download</a>` : ""}</div></div>
    <figure class="portrait">${img(e.image, "Graduation photograph")}</figure></div>`; const b = $("#grad-view"); if (b) b.onclick = () => open(`<div class="certview">${img(e.image, "Graduation photograph")}</div>`); });

  /* filter helper */
  function filters(id, cats, onChange) {
    const el = $("#" + id); if (!el) return;
    el.innerHTML = ["All", ...cats].map((c, i) => `<button class="chip" aria-pressed="${i === 0}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
    el.onclick = e => { const b = e.target.closest(".chip"); if (!b) return; $$(".chip", el).forEach(x => x.setAttribute("aria-pressed", x === b)); onChange(b.dataset.c); };
  }

  /* projects */
  mount("project-grid", el => {
    const lim = +el.dataset.limit || 99;
    const draw = cat => { const list = PROJECTS.filter(p => cat === "All" || p.category === cat).slice(0, lim);
      el.innerHTML = list.map((p, i) => `<button class="card pcard" data-i="${PROJECTS.indexOf(p)}" ${aos(i)} aria-label="Open ${esc(p.title)}"><div class="thumb">${img(p.images && p.images[0], p.title + " screenshot")}</div><div class="pbody"><div class="pmeta"><span>${esc(p.category)}</span><span>${esc(p.status)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>${tagList(p.technologies)}</div></button>`).join("") || `<div class="empty">No projects in this category.</div>`; };
    draw("All");
    filters("project-filters", [...new Set(PROJECTS.map(p => p.category))], draw);
    el.onclick = e => { const c = e.target.closest(".pcard"); if (!c) return; const p = PROJECTS[+c.dataset.i], imgs = p.images && p.images.length ? p.images : [""];
      open(`<h2>${esc(p.title)}</h2><p class="muted">${esc(p.category)} · ${esc(p.status)}${p.completed ? " · " + esc(fmtDate(p.completed)) : ""}</p>
        <div class="gal ${imgs.length > 1 ? "multi" : ""} mt">${imgs.map(s => img(s, p.title + " screenshot")).join("")}</div>
        <div class="msec"><h4>Overview</h4><p>${esc(p.description)}</p></div><div class="msec"><h4>Problem being solved</h4><p>${esc(p.problem)}</p></div><div class="msec"><h4>My contribution</h4><p>${esc(p.contribution)}</p></div>
        <div class="msec"><h4>Key features</h4><ul>${(p.features || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul></div><div class="msec"><h4>Technologies</h4>${tagList(p.technologies)}</div>
        <div class="btn-row">${p.github ? `<a class="btn" href="${esc(p.github)}" target="_blank" rel="noopener"><i data-lucide="github"></i>GitHub repository</a>` : ""}${p.liveDemo ? `<a class="btn primary" href="${esc(p.liveDemo)}" target="_blank" rel="noopener"><i data-lucide="external-link"></i>Live demo</a>` : ""}</div>`); };
  });

  /* certificates */
  mount("cert-grid", el => {
    const C = [...CERTIFICATES].sort((a, b) => String(b.issued).localeCompare(String(a.issued)));
    const areas = [...new Set(C.map(c => c.category))], issuers = [...new Set(C.map(c => c.issuer))];
    $("#cert-summary").innerHTML = [[C.length, "Certificates"], [issuers.length, "Issuing organizations"], [areas.length, "Learning areas" + (areas.length ? ": " + areas.join(", ") : "")]].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${esc(l)}</span></div>`).join("");
    const draw = cat => { const list = C.filter(c => cat === "All" || c.category === cat);
      el.innerHTML = list.map((c, i) => { const idx = C.indexOf(c), src = c.image || ""; return `<article class="card cert" ${aos(i)}>
        <div class="thumb" data-v="${idx}" tabindex="0" role="button" aria-label="Enlarge ${esc(c.title)}">${src ? img(src, c.title + " certificate") : `<div class="pdfmark"><i data-lucide="file-text"></i><span>PDF certificate</span></div>`}</div>
        <div class="pbody"><span class="badge" style="justify-self:start">${esc(c.category)}</span><h3>${esc(c.title)}</h3><div class="muted small">${esc(c.issuer)}</div>
        <dl><dt>Issued</dt><dd>${esc(fmtDate(c.issued))}</dd>${c.expires ? `<dt>Expires</dt><dd>${esc(fmtDate(c.expires))}</dd>` : ""}${c.credentialId ? `<dt>ID</dt><dd>${esc(c.credentialId)}</dd>` : ""}</dl>
        ${c.description ? `<p class="small">${esc(c.description)}</p>` : ""}
        <div class="cert-actions">${c.pdf ? `<a class="btn sm" href="${esc(c.pdf)}" target="_blank" rel="noopener"><i data-lucide="file-text"></i>View PDF</a>` : ""}${c.pdf || c.image ? `<a class="btn sm" href="${esc(c.pdf || c.image)}" download><i data-lucide="download"></i>Download</a>` : ""}${c.verifyUrl ? `<a class="btn sm" href="${esc(c.verifyUrl)}" target="_blank" rel="noopener"><i data-lucide="badge-check"></i>Verify</a>` : ""}</div></div></article>`; }).join("")
        || `<div class="empty">${C.length ? "No certificates in this category yet." : "No certificates added yet. Add your first entry in <code>js/data/certificates.js</code> and put the files in <code>assets/certificates/</code>."}</div>`;
      window.lucide && lucide.createIcons(); };
    draw("All");
    filters("cert-filters", CERT_CATEGORIES, draw);
    const view = t => { const c = C[+t.dataset.v]; if (!c) return; open(`<div class="certview"><h2>${esc(c.title)}</h2><p class="muted">${esc(c.issuer)} · ${esc(fmtDate(c.issued))}</p><div class="mt">${c.image ? img(c.image, c.title + " certificate") : `<iframe src="${esc(c.pdf)}" title="${esc(c.title)}" style="width:100%;height:65vh;border:0;border-radius:8px"></iframe>`}</div></div>`); };
    el.addEventListener("click", e => { const t = e.target.closest(".thumb"); if (t) view(t); });
    el.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".thumb")) { e.preventDefault(); view(e.target); } });
  });

  /* contact form (mailto — no server) */
  mount("contact-form", f => f.addEventListener("submit", e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f)), note = $("#form-note");
    if (!f.checkValidity()) { note.textContent = "Please fill in every field with a valid email address."; return; }
    location.href = `mailto:${P.email}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.message + "\n\n" + d.name + " (" + d.email + ")")}`;
    note.textContent = "Your email app should open. If not, write to " + P.email + " directly.";
  }));

  window.lucide && lucide.createIcons();
  window.AOS && AOS.init({ duration: 500, once: true, offset: 40, disable: reduce });
})();
