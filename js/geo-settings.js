// ===== إعدادات منطقة الطلب (الأدمن): موقع المحل + نصف القطر =====
import { t } from "./i18n.js";
import { h, toast } from "./ui.js";

// بيرجّع عناصر الفورم اللي بتتحط جوه فورم الإعدادات
export function geoFields(data) {
  const lat = h("input", { name: "shop_lat", type: "number", step: "any", value: data.shop_lat ?? "", dir: "ltr" });
  const lng = h("input", { name: "shop_lng", type: "number", step: "any", value: data.shop_lng ?? "", dir: "ltr" });
  const radius = h("input", { name: "geo_radius_m", type: "number", min: 5, max: 5000, value: data.geo_radius_m ?? 40 });
  const status = h("p", { class: "hint" });
  const mapLink = h("a", { class: "btn small", target: "_blank", rel: "noopener" }, t("geo_map"));

  // رابط الخرائط بيظهر لما الإحداثيات تتملي (عشان الأدمن يتأكد إن المكان صح)
  const sync = () => {
    const ok = lat.value !== "" && lng.value !== "";
    mapLink.hidden = !ok;
    if (ok) mapLink.href = `https://www.google.com/maps?q=${lat.value},${lng.value}`;
  };
  lat.addEventListener("input", sync); lng.addEventListener("input", sync); sync();

  // «استخدم موقعي الحالي»: الأدمن يقف في نص المحل ويضغط
  const here = h("button", { type: "button", class: "btn small", onclick: () => {
    if (!navigator.geolocation) return toast(t("cu_geo_unsupported"));
    navigator.geolocation.getCurrentPosition((p) => {
      lat.value = p.coords.latitude.toFixed(6); lng.value = p.coords.longitude.toFixed(6); sync();
      status.textContent = t("geo_got", { n: Math.round(p.coords.accuracy) });
    }, () => toast(t("geo_fail")), { enableHighAccuracy: true, timeout: 15000 });
  } }, t("geo_here"));

  return [
    h("h3", {}, t("geo_title")), h("p", { class: "hint" }, t("geo_hint")),
    h("label", { class: "check" }, h("input", { name: "geo_enabled", type: "checkbox", checked: !!data.geo_enabled }), t("geo_enable")),
    h("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:0 .6rem" },
      h("label", {}, t("geo_lat"), lat), h("label", {}, t("geo_lng"), lng)),
    h("label", {}, t("geo_radius"), radius),
    h("div", { class: "actions", style: "margin-bottom:.5rem" }, here, mapLink), status,
  ];
}

// بيقرا القيم من الفورم ويتحقق منها. بيرمي خطأ برسالة واضحة لو فيه غلط
export function readGeo(f) {
  const enabled = f.get("geo_enabled") === "on";
  const num = (k) => (f.get(k) === "" ? null : Number(f.get(k)));
  const lat = num("shop_lat"), lng = num("shop_lng"), radius = Number(f.get("geo_radius_m"));
  if (enabled && (lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng))) throw new Error(t("geo_need"));
  if (!(radius >= 5 && radius <= 5000)) throw new Error(t("geo_radius_err"));
  return { geo_enabled: enabled, shop_lat: lat, shop_lng: lng, geo_radius_m: Math.round(radius) };
}
