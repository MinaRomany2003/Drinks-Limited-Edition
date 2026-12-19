// ===== الترجمة: عربي / English =====
// عشان تضيف نص جديد: حطه في القاموسين (ar و en) بنفس المفتاح، واستخدمه بـ t("المفتاح")
// أو في HTML بـ data-i18n="المفتاح". اتجاه الصفحة (يمين/شمال) بيتبدّل تلقائي.
const dict = {
  ar: {
    app_title: "Healthy Drink | Orders System",
    login_sub: "سجّل دخولك بحساب الأدمن",
    email: "الإيميل", password: "الباسورد", login_btn: "دخول", logout: "خروج",
    err_creds: "الإيميل أو الباسورد غلط", err_notadmin: "الحساب ده مش أدمن", err_perm: "مشكلة في قراءة الصلاحيات",
    tab_items: "الأصناف", tab_categories: "التصنيفات", tab_settings: "الإعدادات",
    save: "حفظ", cancel: "إلغاء", edit: "تعديل", del: "مسح", export_csv: "تصدير CSV",
    no_data: "مفيش داتا للتصدير", saved: "تم الحفظ", added: "تمت الإضافة",
    // التصنيفات
    cat_new_main: "+ تصنيف رئيسي", cat_new_main_title: "تصنيف رئيسي جديد", cat_new_sub_title: "تصنيف فرعي جديد",
    cat_name: "الاسم", cat_add_sub: "+ فرعي", enable: "تفعيل", disable: "تعطيل", disabled_badge: "معطّل",
    cat_new_name_prompt: "الاسم الجديد", order_title: "الترتيب",
    cat_hint: "الرقم جنب كل تصنيف هو الترتيب في شاشة الكاشير (الأصغر الأول).",
    cat_empty: "لسه مفيش تصنيفات. ابدأ بتصنيف رئيسي زي Hot Drinks.",
    cat_del_confirm: "مسح «{name}»؟",
    cat_del_blocked: "مينفعش تمسحه وفيه أصناف أو فروع تحته. عطّله بدل المسح",
    // الأصناف
    search_ph: "ابحث باسم الصنف", all_cats: "كل التصنيفات", item_new_btn: "+ صنف جديد",
    th_item: "الصنف", th_cat: "التصنيف", th_price: "السعر", th_stock: "المخزون", th_status: "الحالة",
    status_on: "شغال", status_off: "معطّل", no_match: "مفيش أصناف مطابقة",
    item_new: "صنف جديد", item_edit: "تعديل صنف", item_name: "اسم الصنف",
    item_price: "السعر (شامل الضريبة)", item_cat: "التصنيف", item_track: "تتبّع المخزون لهذا الصنف",
    item_qty: "الكمية الحالية", item_low: "نبّهني لما الكمية توصل لـ", item_active: "الصنف شغال (يظهر للكاشير)",
    add_cat_first: "ضيف تصنيف الأول من تبويب التصنيفات",
    item_del_confirm: "مسح «{name}»؟ (لو اتباع قبل كده الأفضل تعطّله)",
    item_del_blocked: "الصنف موجود في أوردرات سابقة. عطّله بدل المسح",
    // الإعدادات
    set_title: "إعدادات المحل", set_name: "اسم المحل (بيظهر على الإيصال)", set_tax: "الضريبة %",
    set_service: "الخدمة %", set_currency: "العملة", set_footer: "سطر أسفل الإيصال", set_saved: "تم حفظ الإعدادات",
    need_config: "املا SUPABASE_URL و SUPABASE_ANON_KEY في ملف js/config.js الأول. الخطوات في README-AR.md",
    tab_orders: "الأوردرات", open_cashier: "شاشة الكاشير", open_admin: "الأدمن",
    err_noaccess: "الحساب ده مش مصرّح له بالدخول", login_sub_cashier: "سجّل دخولك بحساب الكاشير", cashier_title: "الكاشير",
    cat_image: "صورة", cat_image_remove: "شيل الصورة",
    set_incl_note: "الأسعار في السيستم نهائية وشاملة الضريبة، فمفيش ضريبة أو خدمة بتتضاف على الفاتورة.",
    ord_from: "من", ord_to: "إلى", ord_refresh: "تحديث", ord_export: "تصدير Excel",
    th_no: "رقم", th_date: "التاريخ", th_customer: "العميل", th_lines: "الأصناف", th_total: "الإجمالي",
    ord_summary: "{count} أوردر • الإجمالي {total}", ord_empty: "مفيش أوردرات في الفترة دي", ord_xlsx_err: "تعذّر تحميل مكتبة Excel. اتأكد من النت",
    pos_all: "الكل", pos_pick_cat: "اختار تصنيف", pos_no_items: "مفيش أصناف هنا",
    stock_avail: "متاح: {n}", stock_out: "خلصان", stock_low: "قرب يخلص", stock_max: "مفيش أكتر من المتاح",
    pos_order: "الأوردر الحالي", pos_empty: "اضغط على صنف عشان تضيفه", pos_total: "الإجمالي",
    pos_cust_name: "اسم العميل (اختياري)", pos_cust_phone: "رقم العميل (اختياري)",
    pos_save: "حفظ وطباعة", pos_clear: "مسح الأوردر", pos_saving: "جاري الحفظ...", pos_saved: "تم حفظ الأوردر رقم {no}",
    err_stock: "الكمية مش كفاية: {name}", err_save: "مشكلة في حفظ الأوردر",
    rc_order: "أوردر رقم", rc_total: "الإجمالي", rc_customer: "العميل", rc_barista: "تذكرة الباريستا", rc_incl: "الأسعار شاملة الضريبة", rc_items: "الأصناف",
    pos_note: "ملاحظة", pos_note_ph: "مثال: من غير سكر", pos_order_note: "ملاحظة على الأوردر (اختياري)", rc_note: "ملاحظة",
    cat_import: "استيراد", cat_import_title: "استيراد تصنيفات",
    cat_import_hint: "ألصق من Excel عمودين: التصنيف الرئيسي ثم الفرعي (الفرعي اختياري). اللي موجود قبل كده بيتتجاهل.",
    cat_import_ph: "Hot Drinks\tCoffee\nHot Drinks\tTea\nSoft Drinks", cat_import_file: "أو اختار ملف CSV / Excel", cat_import_template: "نزّل نموذج",
    cat_import_done: "تمت الإضافة: {m} تصنيف رئيسي و {s} فرعي", cat_import_empty: "مفيش بيانات صالحة للاستيراد",
    cu_table: "طاولة", cu_table_ph: "رقم الطاولة", cu_closed: "استقبال الطلبات أونلاين مقفول دلوقتي. اطلب من الكاشير.",
    cu_unavail: "غير متاح", cu_add: "إضافة", cu_view_order: "شوف الطلب", cu_items_n: "{n} أصناف", cu_your_order: "طلبك",
    cu_name: "اسمك (اختياري)", cu_phone: "موبايلك (اختياري)", cu_note: "ملاحظات على الطلب (اختياري)",
    cu_send: "ابعت الطلب", cu_sending: "جاري الإرسال...", cu_back: "رجوع", cu_empty_cart: "لسه مضفتش حاجة",
    cu_err_stock: "«{name}» مش متاح دلوقتي. شيله وجرّب تاني", cu_err_busy: "المحل مشغول دلوقتي، جرّب بعد شوية",
    cu_err_generic: "حصلت مشكلة، جرّب تاني", cu_new: "طلب جديد", cu_keep: "سيب الصفحة مفتوحة وهتتحدّث لوحدها",
    cu_s_pending: "في انتظار موافقة الكاشير", cu_s_accepted: "تمت الموافقة، الباريستا بيجهّز طلبك", cu_s_ready: "طلبك جاهز! 🎉",
    cu_s_rejected: "للأسف الطلب اتلغى. كلّم الكاشير", cu_step_1: "مراجعة", cu_step_2: "تجهيز", cu_step_3: "جاهز",
    inc_title: "طلبات العملاء", inc_close: "إغلاق", inc_empty: "مفيش طلبات جديدة", inc_approve: "موافقة وطباعة", inc_reject: "رفض",
    inc_reject_confirm: "رفض الأوردر رقم {no}؟", inc_new: "طلب جديد من عميل", inc_approved: "تمت الموافقة على الأوردر رقم {no}",
    rc_table: "طاولة", open_barista: "شاشة الباريستا", barista_title: "الباريستا", login_sub_barista: "سجّل دخولك بحساب الباريستا أو الكاشير",
    bar_empty: "مفيش أوردرات بتتجهّز", bar_ready: "جاهز ✓", bar_min: "من {n} د",
    st_pending: "بانتظار الموافقة", st_accepted: "اتوافق عليه", st_ready: "جاهز", st_rejected: "مرفوض", th_table: "الطاولة",
    set_online: "استقبال طلبات العملاء أونلاين", qr_title: "أكواد QR للطاولات",
    qr_hint: "كل طاولة ليها كود. العميل يمسحه ويطلب من مكانه. اطبعهم وحطهم على الطاولات.", qr_tables: "عدد الطاولات",
    qr_make: "اعمل الأكواد", qr_scan: "امسح الكود واطلب من مكانك", qr_link: "الرابط العام (من غير رقم طاولة)",
    qr_err: "تعذّر تحميل مكتبة الـ QR أو فتح النافذة. اتأكد من النت وسمح بالنوافذ المنبثقة",
    lang_btn: "English",
  },
  en: {
    app_title: "Healthy Drink | Orders System",
    login_sub: "Sign in with your admin account",
    email: "Email", password: "Password", login_btn: "Sign in", logout: "Sign out",
    err_creds: "Wrong email or password", err_notadmin: "This account is not an admin", err_perm: "Could not read permissions",
    tab_items: "Items", tab_categories: "Categories", tab_settings: "Settings",
    save: "Save", cancel: "Cancel", edit: "Edit", del: "Delete", export_csv: "Export CSV",
    no_data: "No data to export", saved: "Saved", added: "Added",
    cat_new_main: "+ Main category", cat_new_main_title: "New main category", cat_new_sub_title: "New sub-category",
    cat_name: "Name", cat_add_sub: "+ Sub", enable: "Enable", disable: "Disable", disabled_badge: "Disabled",
    cat_new_name_prompt: "New name", order_title: "Order",
    cat_hint: "The number next to each category is its order on the cashier screen (smallest first).",
    cat_empty: "No categories yet. Start with a main category like Hot Drinks.",
    cat_del_confirm: "Delete “{name}”?",
    cat_del_blocked: "Can't delete it while it has items or sub-categories. Disable it instead",
    search_ph: "Search by item name", all_cats: "All categories", item_new_btn: "+ New item",
    th_item: "Item", th_cat: "Category", th_price: "Price", th_stock: "Stock", th_status: "Status",
    status_on: "Active", status_off: "Disabled", no_match: "No matching items",
    item_new: "New item", item_edit: "Edit item", item_name: "Item name",
    item_price: "Price (tax included)", item_cat: "Category", item_track: "Track stock for this item",
    item_qty: "Current quantity", item_low: "Alert me when quantity reaches", item_active: "Item is active (shown to cashier)",
    add_cat_first: "Add a category first from the Categories tab",
    item_del_confirm: "Delete “{name}”? (If it was sold before, disable it instead)",
    item_del_blocked: "This item is in past orders. Disable it instead of deleting",
    set_title: "Shop settings", set_name: "Shop name (shown on the receipt)", set_tax: "Tax %",
    set_service: "Service %", set_currency: "Currency", set_footer: "Receipt footer line", set_saved: "Settings saved",
    need_config: "Fill in SUPABASE_URL and SUPABASE_ANON_KEY in js/config.js first. Steps are in README-AR.md",
    tab_orders: "Orders", open_cashier: "Cashier screen", open_admin: "Admin",
    err_noaccess: "This account is not allowed to sign in here", login_sub_cashier: "Sign in with your cashier account", cashier_title: "Cashier",
    cat_image: "Image", cat_image_remove: "Remove image",
    set_incl_note: "Prices in the system are final and include tax, so no tax or service is added to the bill.",
    ord_from: "From", ord_to: "To", ord_refresh: "Refresh", ord_export: "Export Excel",
    th_no: "No.", th_date: "Date", th_customer: "Customer", th_lines: "Items", th_total: "Total",
    ord_summary: "{count} orders • Total {total}", ord_empty: "No orders in this period", ord_xlsx_err: "Could not load the Excel library. Check your internet",
    pos_all: "All", pos_pick_cat: "Pick a category", pos_no_items: "No items here",
    stock_avail: "In stock: {n}", stock_out: "Out of stock", stock_low: "Low stock", stock_max: "No more stock available",
    pos_order: "Current order", pos_empty: "Tap an item to add it", pos_total: "Total",
    pos_cust_name: "Customer name (optional)", pos_cust_phone: "Customer phone (optional)",
    pos_save: "Save & print", pos_clear: "Clear order", pos_saving: "Saving...", pos_saved: "Order #{no} saved",
    err_stock: "Not enough stock: {name}", err_save: "Could not save the order",
    rc_order: "Order #", rc_total: "Total", rc_customer: "Customer", rc_barista: "BARISTA TICKET", rc_incl: "Prices include tax", rc_items: "Items",
    pos_note: "Note", pos_note_ph: "e.g. no sugar", pos_order_note: "Order note (optional)", rc_note: "Note",
    cat_import: "Import", cat_import_title: "Import categories",
    cat_import_hint: "Paste two columns from Excel: main category, then sub-category (optional). Existing ones are skipped.",
    cat_import_ph: "Hot Drinks\tCoffee\nHot Drinks\tTea\nSoft Drinks", cat_import_file: "Or choose a CSV / Excel file", cat_import_template: "Download template",
    cat_import_done: "Added: {m} main categories and {s} sub-categories", cat_import_empty: "No valid data to import",
    cu_table: "Table", cu_table_ph: "Table number", cu_closed: "Online ordering is closed right now. Please order at the counter.",
    cu_unavail: "Unavailable", cu_add: "Add", cu_view_order: "View order", cu_items_n: "{n} items", cu_your_order: "Your order",
    cu_name: "Your name (optional)", cu_phone: "Your phone (optional)", cu_note: "Order notes (optional)",
    cu_send: "Send order", cu_sending: "Sending...", cu_back: "Back", cu_empty_cart: "Nothing added yet",
    cu_err_stock: "“{name}” is not available right now. Remove it and try again", cu_err_busy: "We're busy right now, please try again in a moment",
    cu_err_generic: "Something went wrong, please try again", cu_new: "New order", cu_keep: "Keep this page open, it updates by itself",
    cu_s_pending: "Waiting for the cashier to confirm", cu_s_accepted: "Confirmed! The barista is preparing your order", cu_s_ready: "Your order is ready! 🎉",
    cu_s_rejected: "Sorry, your order was cancelled. Please talk to the cashier", cu_step_1: "Review", cu_step_2: "Preparing", cu_step_3: "Ready",
    inc_title: "Customer orders", inc_close: "Close", inc_empty: "No new orders", inc_approve: "Approve & print", inc_reject: "Reject",
    inc_reject_confirm: "Reject order #{no}?", inc_new: "New customer order", inc_approved: "Order #{no} approved",
    rc_table: "Table", open_barista: "Barista screen", barista_title: "Barista", login_sub_barista: "Sign in with a barista or cashier account",
    bar_empty: "No orders to prepare", bar_ready: "Ready ✓", bar_min: "{n} min ago",
    st_pending: "Pending", st_accepted: "Accepted", st_ready: "Ready", st_rejected: "Rejected", th_table: "Table",
    set_online: "Accept customer online orders", qr_title: "Table QR codes",
    qr_hint: "Each table gets a code. Customers scan it and order from their seat. Print them and place them on the tables.", qr_tables: "Number of tables",
    qr_make: "Generate codes", qr_scan: "Scan to order from your seat", qr_link: "Public link (no table number)",
    qr_err: "Could not load the QR library or open the window. Check your internet and allow pop-ups",
    lang_btn: "عربي",
  },
};

let lang = "ar";
try { lang = localStorage.getItem("lang") || "ar"; } catch { /* التخزين مش متاح: عادي */ }

export const getLang = () => lang;

// t("key", {name: "x"}) → النص بلغة الواجهة الحالية
export function t(key, vars = {}) {
  let s = dict[lang][key] ?? dict.ar[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

// تغيير اللغة: بنحدّث اتجاه الصفحة وكل النصوص الثابتة في index.html
export function setLang(next) {
  lang = next;
  try { localStorage.setItem("lang", lang); } catch { /* تجاهل */ }
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = t("app_title");
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
}
