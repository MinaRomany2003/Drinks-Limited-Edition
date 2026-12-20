// ===== صفحة العميل: القايمة + السلة + إرسال الأوردر =====
import { db, isConfigured } from "./db.js";
import { t, setLang, getLang } from "./i18n.js";
import { h, money, toast } from "./ui.js";
import { showTracking, resumeTracking, redrawTracking, isTracking } from "./customer-track.js";
import { getPosition, verifyLocation } from "./customer-geo.js";

const $ = (id) => document.getElementById(id);
const S = {
  menu: null,                 // اللي رجعته customer_menu(): التصنيفات والأصناف (فيها "متاح / مش متاح" من غير كميات)
  cart: new Map(),            // item_id → { qty, note }
  selCat: null, selSub: "all",
  table: (new URLSearchParams(location.search).get("t") || "").slice(0, 20),   // رقم الطاولة من الـ QR
  name: "", phone: "", note: "",
};
const cur = () => S.menu?.currency ?? "EGP";
const itemById = (id) => S.menu.items.find((i) => i.id === id);
const cartCount = () => [...S.cart.values()].reduce((s, l) => s + l.qty, 0);
const cartTotal = () => [...S.cart].reduce((s, [id, l]) => s + Number(itemById(id)?.price ?? 0) * l.qty, 0);

// ---------- تحميل القايمة ----------
async function loadMenu() {
  const { data, error } = await db.rpc("customer_menu");
  if (error || !data) { toast(t("cu_err_generic")); return false; }
  S.menu = data;
  const mains = data.categories.filter((c) => !c.parent_id);
  if (!mains.some((m) => m.id === S.selCat)) { S.selCat = mains[0]?.id ?? null; S.selSub = "all"; }
  for (const id of [...S.cart.keys()]) if (!itemById(id)) S.cart.delete(id);   // صنف اتشال من القايمة
  $("shop-title").textContent = !data.shop_name || data.shop_name === "اسم المحل" ? "Healthy Drink" : data.shop_name;
  $("cu-closed").hidden = data.open;
  return true;
}

// ---------- الرسم ----------
function renderAll() {
  $("table-chip").textContent = S.table ? `${t("cu_table")} ${S.table}` : "Orders System";
  renderCats(); renderSubs(); renderItems(); renderBar();
}

function renderCats() {
  const mains = S.menu.categories.filter((c) => !c.parent_id);
  $("cu-cats").replaceChildren(...mains.map((c) =>
    h("button", { class: "cu-cat" + (c.id === S.selCat ? " active" : ""), type: "button",
      onclick: () => { S.selCat = c.id; S.selSub = "all"; renderCats(); renderSubs(); renderItems(); } },
      c.image_data ? h("img", { src: c.image_data, alt: "" }) : null, c.name)));
}

function renderSubs() {
  const subs = S.menu.categories.filter((c) => c.parent_id === S.selCat);
  $("cu-subs").replaceChildren(...(subs.length ? [{ id: "all", name: t("pos_all") }, ...subs] : []).map((s) =>
    h("button", { class: "chip" + (S.selSub === s.id ? " active" : ""), type: "button",
      onclick: () => { S.selSub = s.id; renderSubs(); renderItems(); } }, s.name)));
}

function renderItems() {
  const subs = S.menu.categories.filter((c) => c.parent_id === S.selCat);
  const ids = S.selSub === "all" ? [S.selCat, ...subs.map((s) => s.id)] : [S.selSub];
  const list = S.menu.items.filter((i) => ids.includes(i.category_id));
  $("cu-items").replaceChildren(...(list.length ? list.map(itemRow) : [h("p", { class: "muted" }, t("pos_no_items"))]));
}

function itemRow(it) {
  const line = S.cart.get(it.id);
  const bump = (d) => {
    const qty = (S.cart.get(it.id)?.qty ?? 0) + d;
    if (qty <= 0) S.cart.delete(it.id);
    else S.cart.set(it.id, { qty: Math.min(qty, 20), note: S.cart.get(it.id)?.note ?? "" });
    renderItems(); renderBar();
  };
  // المتاح / مش متاح بس. الكمية الفعلية عمرها ما بتوصل لصفحة العميل
  const control = !it.available ? h("span", { class: "unavail" }, t("cu_unavail"))
    : line ? h("div", { class: "stepper" },
        h("button", { type: "button", class: "minus", onclick: () => bump(-1), "aria-label": "-" }, "−"), h("b", {}, String(line.qty)),
        h("button", { type: "button", onclick: () => bump(1), "aria-label": "+" }, "+"))
    : h("button", { type: "button", class: "add-btn", onclick: () => bump(1), "aria-label": t("cu_add") }, "+");
  return h("div", { class: "cu-item" + (it.available ? "" : " off") },
    h("div", { class: "info" }, h("div", { class: "name" }, it.name), h("div", { class: "price" }, `${money(it.price)} ${cur()}`)), control);
}

function renderBar() {
  const n = cartCount();
  $("cu-bar").hidden = !n || !S.menu.open || isTracking();
  $("cu-open-cart").textContent = `${t("cu_view_order")} · ${t("cu_items_n", { n })} · ${money(cartTotal())} ${cur()}`;
}

// ---------- ورقة الأوردر ----------
function openSheet() {
  const dlg = $("sheet");
  const linesBox = h("div"), totalEl = h("strong");
  const bind = (key, el) => { el.addEventListener("input", () => { S[key] = el.value; }); return el; };
  const nameI = bind("name", h("input", { maxlength: 60, value: S.name, autocomplete: "name" }));
  const phoneI = bind("phone", h("input", { type: "tel", maxlength: 20, value: S.phone, autocomplete: "tel" }));
  const tableI = bind("table", h("input", { required: true, maxlength: 20, value: S.table, placeholder: t("cu_table_ph") }));
  const noteI = bind("note", h("input", { maxlength: 300, value: S.note }));
  const err = h("p", { class: "error", role: "alert" });
  const sendBtn = h("button", { class: "btn primary", type: "submit" }, t("cu_send"));

  const draw = () => {
    if (!S.cart.size) { dlg.close(); return; }
    linesBox.replaceChildren(...[...S.cart].map(([id, l]) => {
      const it = itemById(id);
      const bump = (d) => { l.qty += d; if (l.qty <= 0) S.cart.delete(id); l.qty = Math.min(l.qty, 20); renderItems(); renderBar(); draw(); };
      return h("div", { class: "s-line" },
        h("div", { class: "top" }, h("span", {}, it.name),
          h("div", { class: "stepper" },
            h("button", { type: "button", class: "minus", onclick: () => bump(-1) }, "−"), h("b", {}, String(l.qty)),
            h("button", { type: "button", onclick: () => bump(1) }, "+")),
          h("strong", {}, money(it.price * l.qty))),
        h("input", { value: l.note, maxlength: 120, placeholder: t("pos_note_ph"), onchange: (e) => { l.note = e.target.value.trim(); } }));
    }));
    totalEl.textContent = `${money(cartTotal())} ${cur()}`;
  };

  const form = h("form", { method: "dialog", onsubmit: async (e) => {
    e.preventDefault();
    sendBtn.disabled = true; sendBtn.textContent = t("cu_sending"); err.textContent = "";
    const lines = [...S.cart].map(([item_id, l]) => ({ item_id, qty: l.qty, note: l.note || null }));
    // لو منطقة الطلب مفعّلة: بناخد موقع العميل الحالي وقت الإرسال (السيرفر هو اللي بيتحقق منه)
    let pos = null;
    if (S.menu.geo_required) {
      try { pos = await getPosition(); }
      catch (ex) {
        err.textContent = t(ex.code === "denied" ? "cu_geo_denied" : ex.code === "unsupported" ? "cu_geo_unsupported" : "cu_geo_error");
        sendBtn.disabled = false; sendBtn.textContent = t("cu_send");
        return;
      }
    }
    const { data, error } = await db.rpc("submit_customer_order", { p_name: S.name.trim(), p_phone: S.phone.trim(),
      p_table: S.table.trim(), p_note: S.note.trim() || null, p_lines: lines,
      p_lat: pos?.lat ?? null, p_lng: pos?.lng ?? null, p_acc: pos?.acc ?? null });
    if (error) {
      const m = /INSUFFICIENT_STOCK:(.+)|ITEM_UNAVAILABLE/.exec(error.message);
      err.textContent = m ? t("cu_err_stock", { name: m[1] ?? "" }) : /BUSY/.test(error.message) ? t("cu_err_busy")
        : /OUTSIDE_AREA/.test(error.message) ? t("cu_outside") : /NO_LOCATION/.test(error.message) ? t("cu_geo_error")
        : /ORDERING_CLOSED/.test(error.message) ? t("cu_closed") : t("cu_err_generic");
      if (m) { await loadMenu(); renderAll(); }          // نحدّث "متاح / مش متاح"
      sendBtn.disabled = false; sendBtn.textContent = t("cu_send");
      return;
    }
    dlg.close(); S.cart.clear(); S.note = "";
    renderBar(); showTracking(data.token, backToMenu, cur());
  } },
    h("h2", {}, t("cu_your_order")), linesBox,
    h("div", { class: "s-fields" },
      h("label", { class: "wide" }, t("cu_table_ph"), tableI),
      h("label", {}, t("cu_name"), nameI), h("label", {}, t("cu_phone"), phoneI),
      h("label", { class: "wide" }, t("cu_note"), noteI)),
    h("div", { class: "s-total" }, h("span", {}, t("pos_total")), totalEl), err, sendBtn,
    h("button", { class: "btn", type: "button", style: "width:100%;margin-top:.5rem", onclick: () => dlg.close() }, t("cu_back")));

  dlg.replaceChildren(form);
  draw();
  dlg.showModal();
}

// رجوع للقايمة بعد ما الأوردر يخلص
async function backToMenu() {
  await loadMenu();
  await enterMenu();
}

// ---------- بوابة الموقع ----------
// لو الأدمن فعّل منطقة الطلب: القايمة مبتظهرش إلا بعد ما نتأكد إن العميل جوه المنطقة
async function enterMenu() {
  if (!S.menu.geo_required) return showMenu();
  showGate("asking");
  const r = await verifyLocation();
  if (r.state === "ok") showMenu(); else showGate(r.state);
}
function showMenu() {
  $("geo-view").hidden = true; $("menu-view").hidden = false; S.gate = null;
  renderAll();
}
function showGate(state) {
  S.gate = state;
  $("menu-view").hidden = true;
  const box = $("geo-view");
  box.hidden = false;
  box.className = "track gate" + (state === "outside" ? " out" : "");
  const msg = { asking: "cu_geo_asking", denied: "cu_geo_denied", unsupported: "cu_geo_unsupported", unavailable: "cu_geo_error", outside: "cu_outside" }[state];
  box.replaceChildren(
    h("div", { class: "icon", "aria-hidden": "true" }, state === "outside" ? "📍" : state === "asking" ? "🧭" : "⚠️"),
    h("div", { class: "msg" }, t(msg)),
    state === "outside" ? h("p", { class: "muted" }, t("cu_outside_hint")) : null,
    state === "asking" ? null : h("button", { class: "btn primary", type: "button", onclick: enterMenu }, t("cu_retry")));
}

// ---------- الأحداث والبداية ----------
$("cu-open-cart").addEventListener("click", openSheet);
document.querySelector(".lang-btn").addEventListener("click", () => {
  setLang(getLang() === "ar" ? "en" : "ar");
  document.title = $("shop-title").textContent;
  document.querySelector(".lang-btn").textContent = t("lang_btn");
  if (S.menu) renderAll();
  if (S.gate) showGate(S.gate);
  redrawTracking();
});

setLang(getLang());
document.querySelector(".lang-btn").textContent = t("lang_btn");
if (!isConfigured) {
  document.body.innerHTML = `<p style="padding:2rem;font-family:sans-serif">${t("need_config")}</p>`;
} else if (await loadMenu()) {
  document.title = $("shop-title").textContent;
  // لو العميل كان بعت أوردر وقفل الصفحة، بنرجّعه لمتابعته (من غير فحص موقع). غير كده بنفتح القايمة بعد فحص الموقع
  if (!(await resumeTracking(backToMenu, cur()))) await enterMenu();
  // تحديث "متاح / مش متاح" كل دقيقة (مش بنقاطع العميل لو فاتح ورقة الأوردر)
  setInterval(async () => {
    if (document.hidden || isTracking() || $("sheet").open) return;
    if (await loadMenu()) renderAll();
  }, 60000);
}
