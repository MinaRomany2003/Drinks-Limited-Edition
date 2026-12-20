// ===== شاشة الكاشير: طلبات العملاء الجديدة (موافقة / رفض) =====
import { db } from "./db.js";
import { t } from "./i18n.js";
import { h, money, toast, beep } from "./ui.js";
import { loadData } from "./pos-state.js";
import { printReceipts } from "./pos-receipt.js";

let timer = null, pending = [], lastCount = 0, onStockChange = () => {};
const $ = (id) => document.getElementById(id);

export function startIncoming(onChange) {
  onStockChange = onChange; lastCount = 0;
  $("incoming-btn").onclick = () => { $("incoming").hidden = !$("incoming").hidden; renderList(); };
  $("incoming-close").onclick = () => { $("incoming").hidden = true; };
  poll();
  timer = setInterval(poll, 5000);       // بنسأل كل 5 ثواني عن طلبات جديدة
}
export function stopIncoming() { clearInterval(timer); pending = []; $("incoming").hidden = true; setBadge(0); }
export const redrawIncoming = () => renderList();

function setBadge(n) {
  const b = $("incoming-count");
  b.textContent = n; b.hidden = !n;
  $("incoming-btn").classList.toggle("has-new", n > 0);
}

async function poll() {
  const { data, error } = await db.from("orders")
    .select("id,order_no,created_at,total,note,table_label,guest_name,guest_phone,geo_distance_m,order_items(item_name,qty,note)")
    .eq("status", "pending").order("created_at");
  if (error) return;
  pending = data; setBadge(data.length);
  if (data.length > lastCount) { beep(); toast(t("inc_new")); }
  lastCount = data.length;
  if (!$("incoming").hidden) renderList();
}

function renderList() {
  $("incoming-list").replaceChildren(...(pending.length ? pending.map(card) : [h("p", { class: "muted" }, t("inc_empty"))]));
}

function card(o) {
  const who = [o.guest_name, o.guest_phone].filter(Boolean).join(" • ");
  const approveBtn = h("button", { class: "btn primary", type: "button", onclick: async () => {
    approveBtn.disabled = true;
    const { data, error } = await db.rpc("approve_order", { p_order_id: o.id });
    if (error) {
      const m = /INSUFFICIENT_STOCK:(.+)/.exec(error.message);          // المخزون خلص بين الطلب والموافقة
      toast(m ? t("err_stock", { name: m[1] }) : `${t("err_save")}: ${error.message}`);
      approveBtn.disabled = false; return;
    }
    printReceipts(data, { name: data.customer_name ?? "", phone: data.customer_phone ?? "" });   // إيصال العميل + إيصال الباريستا
    toast(t("inc_approved", { no: data.order_no }));
    await poll(); await loadData(); onStockChange();
  } }, t("inc_approve"));
  return h("div", { class: "inc-card" },
    h("div", { class: "inc-head" }, h("span", {}, `#${o.order_no}${o.table_label ? ` · ${t("rc_table")} ${o.table_label}` : ""}`), h("span", {}, money(o.total))),
    who || o.geo_distance_m != null
      ? h("div", { class: "inc-meta" }, [who, o.geo_distance_m != null ? t("inc_dist", { n: o.geo_distance_m }) : ""].filter(Boolean).join(" • ")) : null,
    ...o.order_items.flatMap((l) => [h("div", {}, `${l.qty} × ${l.item_name}`), l.note ? h("div", { class: "inc-note" }, `↳ ${l.note}`) : null]),
    o.note ? h("div", { class: "inc-note" }, `${t("rc_note")}: ${o.note}`) : null,
    h("div", { class: "inc-actions" }, approveBtn,
      h("button", { class: "btn danger", type: "button", onclick: async () => {
        if (!confirm(t("inc_reject_confirm", { no: o.order_no }))) return;
        const { error } = await db.rpc("reject_order", { p_order_id: o.id });
        error ? toast(error.message) : poll();
      } }, t("inc_reject"))));
}
