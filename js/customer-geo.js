// ===== تحديد موقع العميل والتأكد إنه جوه منطقة الطلب =====
// ملحوظة: الصفحة بتسأل السيرفر «هل أنا جوه المنطقة؟». السيرفر هو اللي بيحسب المسافة،
// ومكان المحل مش بيظهر في الصفحة. ونفس الفحص بيتكرر وقت إرسال الأوردر.
import { db } from "./db.js";

// بيرجّع {lat, lng, acc} أو بيرمي خطأ فيه code: unsupported / denied / unavailable
export function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(Object.assign(new Error("unsupported"), { code: "unsupported" }));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
      (e) => reject(Object.assign(new Error("geo"), { code: e.code === 1 ? "denied" : "unavailable" })),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });   // GPS دقيق، وبنقبل موقع عمره 10 ثواني
  });
}

// بيرجّع { state: "ok", pos } أو { state: "outside" | "denied" | "unsupported" | "unavailable" }
export async function verifyLocation() {
  let pos;
  try { pos = await getPosition(); } catch (e) { return { state: e.code }; }
  const { data, error } = await db.rpc("check_location", { p_lat: pos.lat, p_lng: pos.lng, p_acc: pos.acc });
  if (error || !data) return { state: "unavailable" };
  return data.allowed ? { state: "ok", pos } : { state: "outside" };
}
