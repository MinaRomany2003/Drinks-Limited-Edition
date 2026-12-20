// ===== شاشة الباريستا: الأوردرات اللي اتوافق عليها وبتتجهّز، وزرار "جاهز" =====
import { db, isConfigured } from "./db.js";
import { signIn, signOut, currentRole } from "./auth.js";
import { t, setLang, getLang } from "./i18n.js";
import { h, toast, beep } from "./ui.js";

const $ = (id) => document.getElementById(id);
const ROLES = ["barista", "cashier", "admin"];
let timer = null, orders = [], seen = new Set(), firstLoad = true;

async function poll() {
  const { data, error } = await db.from("orders")
    .select("id,order_no,created_at,note,table_label,guest_name,customers(name),order_items(item_name,qty,note)")
    .eq("status", "accepted").order("created_at");
  if (error) return;
  orders = data;
  // صوت لما أوردر جديد يدخل الطابور (مش أول تحميل)
  if (!firstLoad && data.some((o) => !seen.has(o.id))) beep();
  data.forEach((o) => seen.add(o.id)); firstLoad = false;
  render();
}

function render() {
  const b = $("bq-count"); b.textContent = orders.length; b.hidden = !orders.length;
  const mins = (o) => Math.max(0, Math.round((Date.now() - new Date(o.created_at)) / 60000));
  $("queue").replaceChildren(...(orders.length ? orders.map((o) => {
    const who = o.customers?.name ?? o.guest_name;
    const btn = h("button", { class: "btn primary", type: "button", onclick: async () => {
      btn.disabled = true;
      const { error } = await db.rpc("set_order_ready", { p_order_id: o.id });
      error ? (toast(error.message), btn.disabled = false) : poll();
    } }, t("bar_ready"));
    return h("div", { class: "bq-card" },
      h("div", { class: "bq-head" }, h("span", { class: "bq-no" }, `#${o.order_no}`),
        h("span", { class: "bq-meta" }, t("bar_min", { n: mins(o) }))),
      o.table_label || who ? h("div", { class: "bq-meta" }, [o.table_label ? `${t("rc_table")} ${o.table_label}` : "", who].filter(Boolean).join(" • ")) : null,
      ...o.order_items.flatMap((l) => [h("div", { class: "bq-line" }, `${l.qty} × ${l.item_name}`), l.note ? h("div", { class: "bq-note" }, `↳ ${l.note}`) : null]),
      o.note ? h("div", { class: "bq-onote" }, `${t("rc_note")}: ${o.note}`) : null, btn);
  }) : [h("p", { class: "muted bq-empty" }, t("bar_empty"))]));
}

function applyLang(lang) {
  setLang(lang);
  document.title = "Healthy Drink | Barista";
  document.querySelectorAll(".lang-btn").forEach((b) => (b.textContent = t("lang_btn")));
}
function showApp() {
  $("login-view").hidden = true; $("app-view").hidden = false;
  firstLoad = true; seen = new Set(); poll(); clearInterval(timer); timer = setInterval(poll, 5000);
}
const showLogin = () => { clearInterval(timer); $("app-view").hidden = true; $("login-view").hidden = false; };

$("logout-btn").addEventListener("click", async () => { await signOut(); showLogin(); });
document.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", () => {
  applyLang(getLang() === "ar" ? "en" : "ar"); $("login-error").textContent = ""; render();
}));
$("login-form").addEventListener("submit", async (e) => {
  e.preventDefault(); $("login-error").textContent = "";
  const f = new FormData(e.target);
  try { await signIn(f.get("email"), f.get("password"), ROLES); e.target.reset(); showApp(); }
  catch (ex) { $("login-error").textContent = ex.message; }
});

applyLang(getLang());
if (!isConfigured) document.body.innerHTML = `<p style="padding:2rem;font-family:sans-serif;color:#E9F3F9">${t("need_config")}</p>`;
else (await currentRole(ROLES)) ? showApp() : showLogin();
