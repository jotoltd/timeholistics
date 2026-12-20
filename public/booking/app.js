/* TimeHolistics on-site booking — powered by Bookting's public API.
   GET /api/profile · GET /api/slots · POST /api/bookings */
(() => {
  "use strict";
  const SLUG = "timeholistics";
  const API = ""; // same origin — venue domain serves /api/* via Bookting
  const STRIPE_PK = "pk_live_51Sf8K48kM0PxNFh2ypFvJa5eg5oasL5DBskLa8ndy2FY7zdA5SP1WV7tMNBBWn0J9bKg4rXpBQdYfPGJx9QWlu68009JactjeI";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (c, cur = "GBP") => { const u = String(cur || "GBP").toUpperCase(); return (u === "GBP" ? "£" : u === "EUR" ? "€" : u === "USD" ? "$" : "£") + (c / 100).toFixed(c % 100 ? 2 : 0); };

  const state = {
    venue: null, services: [], category: "All",
    service: null, month: null, calData: null,
    date: null, slots: [], popular: [], slot: null,
  };

  // ---------- theme toggle (same key as the rest of the site) ----------
  const themeBtn = $("#themeToggle");
  const SUN = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const paintTheme = () => { themeBtn.innerHTML = document.documentElement.dataset.theme === "dark" ? SUN : MOON; };
  paintTheme();
  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("timeholistics-theme", next); } catch {}
    paintTheme();
  });

  // ---------- helpers ----------
  const tz = () => state.venue?.timezone || "Europe/London";
  const todayInTz = () => new Date().toLocaleDateString("en-CA", { timeZone: tz() });
  const fmtSlot = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz() });
  const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

  async function api(path, opts) {
    const res = await fetch(API + path, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  // ---------- steps ----------
  function goStep(n) {
    $$(".bk-panel").forEach((p) => p.classList.remove("is-active"));
    $(`#step-${["service", "time", "details", "done"][n - 1]}`).classList.add("is-active");
    $$(".bk-step").forEach((s) => {
      const i = +s.dataset.step;
      s.classList.toggle("is-active", i === n);
      s.classList.toggle("is-done", i < n);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- step 1: services ----------
  const svcCard = (s) => `
      <button class="bk-svc" data-id="${s.id}">
        <span class="bk-svc-main">
          <h3>${esc(s.name)}</h3>
          <span class="bk-meta"><span>${s.durationMin} min</span>${s.capacity > 1 ? `<span>up to ${s.capacity}</span>` : ""}</span>
        </span>
        <span class="bk-svc-side">
          <span class="bk-price">${s.priceCents ? money(s.priceCents, s.currency || state.venue.currency) : "Free"}</span>
          <span class="bk-arrow">→</span>
        </span>
      </button>`;

  function renderServices() {
    const q = ($("#svcSearch").value || "").toLowerCase().trim();
    const list = state.services
      .filter((s) =>
        (state.category === "All" || s.category === state.category) &&
        (!q || s.name.toLowerCase().includes(q) || (s.description || "").toLowerCase().includes(q))
      )
      .sort((a, b) => a.name.localeCompare(b.name));
    const el = $("#svcList");
    const countEl = $("#svcCount");
    if (countEl) countEl.textContent = list.length === state.services.length ? `${list.length} treatments` : `${list.length} of ${state.services.length} treatments`;
    if (!list.length) { el.innerHTML = `<p class="bk-empty">No treatments match — try another search.</p>`; return; }
    if (state.category === "All" && !q) {
      // Group under category headings so 60+ services stay scannable.
      const groups = new Map();
      for (const s of list) {
        const c = s.category || "Other treatments";
        if (!groups.has(c)) groups.set(c, []);
        groups.get(c).push(s);
      }
      el.innerHTML = [...groups.entries()].map(([c, items]) => `
        <div class="bk-group">
          <h2 class="bk-group-title">${esc(c)}</h2>
          <div class="bk-group-grid">${items.map(svcCard).join("")}</div>
        </div>`).join("");
    } else {
      el.innerHTML = list.map(svcCard).join("");
    }
    $$(".bk-svc", el).forEach((b) => b.addEventListener("click", () => selectService(b.dataset.id)));
  }

  function renderCats() {
    const cats = ["All", ...new Set(state.services.map((s) => s.category).filter(Boolean))];
    $("#svcCats").innerHTML = cats.map((c) =>
      `<button class="bk-cat${c === state.category ? " active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
    $$(".bk-cat").forEach((b) => b.addEventListener("click", () => { state.category = b.dataset.cat; renderCats(); renderServices(); }));
  }

  function selectService(id) {
    state.service = state.services.find((s) => s.id === id);
    if (!state.service) return;
    state.date = state.slot = null; state.slots = []; state.calData = null;
    $("#chosenService").innerHTML = `<div><strong>${esc(state.service.name)}</strong>${state.service.description ? `<br/><span class="bk-chosen-desc">${esc(state.service.description)}</span>` : ""}<br/><span>${state.service.durationMin} min${state.service.priceCents ? " · " + money(state.service.priceCents, state.service.currency || state.venue.currency) : " · Free"}</span></div>
      <button class="bk-change" id="changeService">Change</button>`;
    $("#chosenService").querySelector("#changeService").addEventListener("click", () => goStep(1));
    $("#partyWrap").hidden = state.service.capacity <= 1;
    $("#slotsHead").textContent = "Pick a day";
    $("#slotList").innerHTML = `<p class="bk-slots-empty">Choose a date on the calendar.</p>`;
    state.month = new Date();
    loadMonth().then(() => { renderCal(); goStep(2); });
  }

  // ---------- step 2: calendar + slots ----------
  async function loadMonth() {
    const key = monthKey(state.month);
    state.calData = await api(`/api/slots?slug=${SLUG}&serviceId=${state.service.id}&month=${key}`).catch(() => null);
    return state.calData;
  }

  function renderCal() {
    const y = state.month.getFullYear(), m = state.month.getMonth();
    $("#calTitle").textContent = state.month.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    const d = state.calData || { openDow: [], blocked: [], days: {} };
    const today = todayInTz();
    const maxDay = new Date(Date.now() + Math.max(1, d.maxAdvanceDays || 60) * 864e5).toLocaleDateString("en-CA", { timeZone: tz() });
    let html = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((w) => `<div class="bk-dow">${w}</div>`).join("");
    const firstDow = new Date(Date.UTC(y, m, 1)).getUTCDay();
    const dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    for (let i = 0; i < firstDow; i++) html += `<div></div>`;
    for (let day = 1; day <= dim; day++) {
      const ds = `${y}-${String(m + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const dow = new Date(Date.UTC(y, m, day)).getUTCDay();
      const open = d.openDow.includes(dow) && !d.blocked.includes(ds) && ds >= today && ds <= maxDay;
      const left = d.days?.[ds];
      const sel = state.date === ds ? " is-selected" : "";
      html += `<button class="bk-day${sel}" data-date="${ds}" ${open ? "" : "disabled"}>${day}${left ? `<small>${left} left</small>` : ""}</button>`;
    }
    $("#calGrid").innerHTML = html;
    $$(".bk-day:not(:disabled)", $("#calGrid")).forEach((b) => b.addEventListener("click", () => pickDay(b.dataset.date)));
  }

  async function pickDay(ds) {
    state.date = ds; state.slot = null;
    renderCal();
    $("#slotsHead").textContent = new Date(ds + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    $("#slotList").innerHTML = `<p class="bk-slots-empty">Finding times…</p>`;
    const party = Math.max(1, Number($("#bkForm [name=partySize]")?.value) || 1);
    const data = await api(`/api/slots?slug=${SLUG}&serviceId=${state.service.id}&date=${ds}&partySize=${party}`).catch(() => null);
    state.slots = data?.slots || []; state.popular = data?.popular || [];
    if (!state.slots.length) {
      $("#slotList").innerHTML = `<p class="bk-slots-empty">No times left this day — try another date.</p>`;
      return;
    }
    $("#slotList").innerHTML = state.slots.map((iso) => `
      <button class="bk-slot" data-iso="${iso}">
        <time>${fmtSlot(iso)}</time>
        ${state.popular.includes(iso) ? `<span class="bk-pop">Popular</span>` : ""}
      </button>`).join("");
    $$(".bk-slot").forEach((b) => b.addEventListener("click", () => {
      state.slot = b.dataset.iso;
      $$(".bk-slot").forEach((x) => x.classList.toggle("is-selected", x === b));
      $("#chosenSlot").innerHTML = `<div><strong>${esc(state.service.name)}</strong><br/><span>${new Date(state.date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} at ${fmtSlot(state.slot)}</span></div>
        <button class="bk-change" id="changeTime">Change</button>`;
      $("#chosenSlot").querySelector("#changeTime").addEventListener("click", () => goStep(2));
      goStep(3);
    }));
  }

  $("#calPrev").addEventListener("click", async () => { state.month.setMonth(state.month.getMonth() - 1); state.date = null; await loadMonth(); renderCal(); $("#slotList").innerHTML = `<p class="bk-slots-empty">Pick a day</p>`; $("#slotsHead").textContent = "Pick a day"; });
  $("#calNext").addEventListener("click", async () => { state.month.setMonth(state.month.getMonth() + 1); state.date = null; await loadMonth(); renderCal(); $("#slotList").innerHTML = `<p class="bk-slots-empty">Pick a day</p>`; $("#slotsHead").textContent = "Pick a day"; });
  $("#backToService").addEventListener("click", () => goStep(1));
  $("#backToTime").addEventListener("click", () => { state.slot = null; goStep(2); });

  // ---------- step 3: details ----------
  function setupWaiver() {
    if (!state.venue?.waiverText) return;
    const waiverWrap = $("#waiverWrap");
    waiverWrap.hidden = false;
    $("#waiverRead").addEventListener("click", () => alert(state.venue.waiverText));
    $("[name=waiverAgreed]").addEventListener("change", (e) => { $("[name=waiverName]").hidden = !e.target.checked; $("[name=waiverName]").required = e.target.checked; });
  }

  // ---------- embedded Stripe checkout — payment stays on this page ----------
  function showPayPanel() {
    $$(".bk-panel").forEach((p) => p.classList.remove("is-active"));
    $("#step-pay").classList.add("is-active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function loadStripeJs() {
    if (window.Stripe) return Promise.resolve();
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://js.stripe.com/v3/";
      s.onload = res;
      s.onerror = () => rej(new Error("Couldn't load secure payment — check your connection and try again."));
      document.head.appendChild(s);
    });
  }
  async function startEmbeddedCheckout(clientSecret) {
    const mount = $("#stripeMount");
    mount.innerHTML = `<p class="bk-slots-empty">Loading secure payment…</p>`;
    showPayPanel();
    try {
      await loadStripeJs();
      const stripe = window.Stripe(STRIPE_PK);
      const checkout = await stripe.initEmbeddedCheckout({ clientSecret });
      mount.innerHTML = "";
      checkout.mount(mount);
    } catch (ex) {
      mount.innerHTML = `<p class="bk-slots-empty">${esc(ex.message || "Payment failed to load — please try again.")}</p>`;
      const back = document.createElement("button");
      back.className = "bk-change";
      back.textContent = "← Back to details";
      back.style.cssText = "display:block;margin:14px auto 0";
      back.addEventListener("click", () => goStep(3));
      mount.appendChild(back);
    }
  }

  $("#bkForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#formError"); err.textContent = "";
    const f = e.target;
    if (!f.checkValidity()) { err.textContent = "Please fill in the highlighted fields."; f.reportValidity(); return; }
    const btn = $("#submitBtn"); btn.disabled = true; btn.querySelector("span").textContent = "Booking…";
    const body = {
      slug: SLUG, serviceId: state.service.id, startAt: state.slot,
      customerName: f.name.value.trim(), customerEmail: f.email.value.trim().toLowerCase(),
      customerPhone: f.phone.value.trim(), partySize: Math.max(1, Number(f.partySize?.value) || 1),
      notes: f.notes.value.trim(), embed: true,
    };
    if (f.waiverAgreed?.checked) body.waiverName = f.waiverName.value.trim();
    try {
      const data = await api("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (data.clientSecret) { startEmbeddedCheckout(data.clientSecret); return; }
      if (data.checkoutUrl) { location.href = data.checkoutUrl; return; }
      $("#doneText").textContent = data.manageUrl
        ? "We've emailed your confirmation. You can view or cancel anytime using the link below."
        : "We've emailed your confirmation — see you soon.";
      const mg = $("#doneManage");
      if (data.manageUrl) { mg.href = data.manageUrl; mg.style.display = ""; } else mg.style.display = "none";
      goStep(4);
    } catch (ex) {
      err.textContent = ex.message || "Something went wrong — please try again.";
      btn.disabled = false; btn.querySelector("span").textContent = "Continue to payment";
    }
  });

  // ---------- boot ----------
  (async () => {
    try {
      const d = await api(`/api/profile?slug=${SLUG}`);
      state.venue = d.venue; state.services = d.services || [];
      document.title = `Book your treatment | ${state.venue.name}`;
      setupWaiver();
      renderCats(); renderServices();
      $("#svcSearch").addEventListener("input", renderServices);
    } catch {
      $("#svcList").innerHTML = `<p class="bk-empty">We couldn't load treatments — please refresh or <a href="/" style="color:var(--copper)">try again later</a>.</p>`;
    }
  })();

  function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
})();
