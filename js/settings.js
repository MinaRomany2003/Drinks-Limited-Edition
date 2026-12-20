// ===== إعدادات المحل: الاسم، العملة، تذييل الإيصال =====
// جدول settings فيه صف واحد بس (id = 1)
import { db } from "./db.js";
import { t } from "./i18n.js";
import { h, toast } from "./ui.js";
import { qrCard } from "./qr.js";
import { geoFields, readGeo } from "./geo-settings.js";

export async function renderSettings(root) {
  const { data, error } = await db.from("settings").select("*").eq("id", 1).single();
  if (error) return root.replaceChildren(h("p", { class: "error" }, error.message));

  const field = (labelKey, name, type, value, extra = {}) =>
    h("label", {}, t(labelKey), h("input", { name, type, value: value ?? "", ...extra }));

  const form = h("form", { class: "card", onsubmit: async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    let geo;
    try { geo = readGeo(f); } catch (ex) { return toast(ex.message); }   // تحقق من إعدادات الموقع الأول
    const { error } = await db.from("settings").update({
      ...geo,
      shop_name: f.get("shop_name").trim(),
      currency: f.get("currency").trim(),
      receipt_footer: f.get("receipt_footer").trim(),
      accept_online_orders: f.get("accept_online_orders") === "on",
    }).eq("id", 1);
    if (error) return toast(error.message);
    document.getElementById("shop-title").textContent = f.get("shop_name");
    toast(t("set_saved"));
  } },
    h("h2", {}, t("set_title")),
    field("set_name", "shop_name", "text", data.shop_name, { required: true }),
    h("p", { class: "muted" }, t("set_incl_note")),   // الأسعار شاملة الضريبة: مفيش ضريبة أو خدمة منفصلة
    field("set_currency", "currency", "text", data.currency),
    field("set_footer", "receipt_footer", "text", data.receipt_footer),
    h("label", { class: "check" }, h("input", { name: "accept_online_orders", type: "checkbox", checked: data.accept_online_orders !== false }), t("set_online")),
    ...geoFields(data),
    h("button", { class: "btn primary", type: "submit" }, t("save")));
  root.replaceChildren(form, qrCard(data.shop_name));
}
