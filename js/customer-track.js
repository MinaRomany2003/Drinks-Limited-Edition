// ===== متابعة حالة أوردر العميل =====
// العميل مفيش عنده حساب: كل أوردر ليه توكن عشوائي سري بيتخزّن في موبايله، وبنسأل الداتابيز عن حالته كل ثواني.
import { db } from "./db.js";
import { t } from "./i18n.js";
import { h, money } from "./ui.js";

const KEY = "ho_track", MAX_AGE = 12 * 3600 * 1000;   // بنفتكر الأوردر 12 ساعة
let timer = null, token = null, onNewCb = null, last = null, lastStatus = null, currency = "EGP";

const store = {
  save: (tk) => { try { localStorage.setItem(KEY, JSON.stringify({ token: tk, at: Date.now() })); } catch { /* تجاهل */ } },
  read: () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return v && Date.now() - v.at < MAX_AGE ? v.token : null; } catch { return null; } },
  clear: () => { try { localStorage.removeItem(KEY); } catch { /* تجاهل */ } },
};

const fetchOrder = async (tk) => (await db.rpc("track_order", { p_token: tk })).data;

// بيرجّع true لو فيه أوردر محفوظ لسه موجود وفتحنا شاشة متابعته
export async function resumeTracking(onNew, cur) {
  const tk = store.read();
  if (!tk) return false;
  const data = await fetchOrder(tk);
  if (!data) { store.clear(); return false; }
  begin(tk, onNew, cur, data);
  return true;
}

// بعد ما العميل يبعت أوردر جديد
export function showTracking(tk, onNew, cur) { store.save(tk); begin(tk, onNew, cur, null); }

function begin(tk, onNew, cur, first) {
  token = tk; onNewCb = onNew; currency = cur || currency; lastStatus = null;
  document.getElementById("menu-view").hidden = true;
  document.getElementById("cu-bar").hidden = true;
  document.getElementById("track-view").hidden = false;
  first ? apply(first) : poll();
}

// إعادة رسم بنفس الداتا (لما اللغة تتغيّر)
export const redrawTracking = () => { if (last) render(last); };
export const isTracking = () => !document.getElementById("track-view").hidden;

async function poll() {
  clearTimeout(timer);
  const data = await fetchOrder(token);
  if (data) apply(data);
  else timer = setTimeout(poll, 6000);   // مشكلة شبكة مؤقتة: نحاول تاني
}

function apply(data) {
  render(data);
  if (data.status === "ready" && lastStatus && lastStatus !== "ready") navigator.vibrate?.([200, 100, 200]);
  lastStatus = data.status;
  clearTimeout(timer);
  if (data.status === "pending" || data.status === "accepted") timer = setTimeout(poll, 4000);
}

function render(data) {
  last = data;
  const st = data.status;
  const step = { pending: 1, accepted: 2, ready: 3 }[st] ?? 0;
  const done = st === "ready" || st === "rejected";
  const box = document.getElementById("track-view");
  box.className = "track" + (st === "ready" ? " ready" : "");
  box.replaceChildren(
    h("div", { class: "muted" }, `${t("rc_order")}`),
    h("div", { class: "no" }, `#${data.order_no}`),
    data.table_label ? h("div", { class: "muted" }, `${t("cu_table")} ${data.table_label}`) : null,
    h("div", { class: "msg" }, t("cu_s_" + st)),
    st !== "rejected" ? h("div", { class: "steps" },
      ["cu_step_1", "cu_step_2", "cu_step_3"].map((k, i) => h("div", { class: "step" + (step > i ? " on" : "") }, h("i"), t(k)))) : null,
    h("div", { class: "card" },
      data.lines.flatMap((l) => [
        h("div", { class: "row" }, h("span", {}, `${l.qty} × ${l.name}`), h("span", {}, money(l.unit_price * l.qty))),
        l.note ? h("div", { class: "note" }, `↳ ${l.note}`) : null]),
      data.note ? h("div", { class: "note" }, `${t("rc_note")}: ${data.note}`) : null,
      h("div", { class: "row total-line" }, h("strong", {}, t("pos_total")), h("strong", {}, `${money(data.total)} ${currency}`))),
    done ? h("button", { class: "btn primary", type: "button", onclick: () => { store.clear(); clearTimeout(timer); box.hidden = true; onNewCb?.(); } }, t("cu_new"))
         : h("p", { class: "muted" }, t("cu_keep")));
}
