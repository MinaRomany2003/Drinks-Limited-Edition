// ===== أكواد QR للطاولات: كل طاولة ليها كود بيفتح صفحة الطلب برقم الطاولة =====
import { t, getLang } from "./i18n.js";
import { h, toast } from "./ui.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// مكتبة توليد QR (بتتحمّل وقت الحاجة بس)
function loadQrLib() {
  if (window.qrcode) return Promise.resolve(window.qrcode);
  return new Promise((resolve, reject) => {
    const s = h("script", { src: "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js" });
    s.onload = () => resolve(window.qrcode);
    s.onerror = () => reject(new Error(t("qr_err")));
    document.head.append(s);
  });
}

export function qrCard(shopName) {
  const baseUrl = new URL("order.html", location.href).href;
  const count = h("input", { type: "number", min: 1, max: 100, value: 10 });
  return h("div", { class: "card" },
    h("h2", {}, t("qr_title")), h("p", { class: "hint" }, t("qr_hint")),
    h("label", {}, t("qr_link"), h("input", { readonly: true, value: baseUrl, onfocus: (e) => e.target.select(), dir: "ltr" })),
    h("label", {}, t("qr_tables"), count),
    h("button", { class: "btn primary", type: "button", onclick: () => makeSheet(shopName, baseUrl, Number(count.value)).catch((e) => toast(e.message)) }, t("qr_make")));
}

// صفحة طباعة فيها كود لكل طاولة
async function makeSheet(shopName, baseUrl, n) {
  const qrcode = await loadQrLib();
  const w = window.open("", "_blank");
  if (!w) throw new Error(t("qr_err"));
  const cells = Array.from({ length: Math.min(Math.max(n, 1), 100) }, (_, i) => {
    const qr = qrcode(0, "M"); qr.addData(`${baseUrl}?t=${i + 1}`); qr.make();
    return `<div class="cell"><div class="shop">${esc(shopName)}</div>${qr.createSvgTag(6, 0)}<div class="tbl">${esc(t("rc_table"))} ${i + 1}</div><div class="hint">${esc(t("qr_scan"))}</div></div>`;
  }).join("");
  const lang = getLang();
  w.document.write(`<!doctype html><html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><head><meta charset="utf-8"><title>QR</title>
<style>body{font-family:Tahoma,sans-serif;margin:8mm}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}
.cell{border:2px solid #B84A2E;border-radius:6mm;padding:5mm;text-align:center;break-inside:avoid}.cell svg{width:46mm;height:46mm}
.shop{font-weight:800;font-size:16px}.tbl{font-size:22px;font-weight:800;color:#B84A2E}.hint{font-size:11px;color:#555}</style></head>
<body><div class="grid">${cells}</div><script>setTimeout(function(){print()},400)<\/script></body></html>`);
  w.document.close();
}
