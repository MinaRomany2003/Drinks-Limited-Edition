<div align="center">

# Healthy Drink — Orders System **Plus**

**QR table ordering · Cashier approval · Barista queue · Geofenced ordering · Admin analytics**

A complete, serverless point-of-sale and ordering system for cafés and juice bars.
Customers order from their seat, the cashier approves, the barista prepares, and the customer watches the status live — in Arabic or English, on any device.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth%20%2B%20RLS-3ECF8E?logo=supabase&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)
![i18n](https://img.shields.io/badge/i18n-Arabic%20%7C%20English-C8553A)

[Live demo](#) · [Screenshots](#screenshots) · [Quick start](#quick-start) · [النسخة العربية](#-النسخة-العربية)

</div>

---

## Table of contents

1. [Overview](#overview)
2. [Editions](#editions)
3. [Screenshots](#screenshots)
4. [Features](#features)
5. [How it works](#how-it-works)
6. [Tech stack](#tech-stack)
7. [Project structure](#project-structure)
8. [Database](#database)
9. [Security model](#security-model)
10. [Quick start](#quick-start)
11. [Configuration](#configuration)
12. [Printing setup](#printing-setup)
13. [Data and analytics](#data-and-analytics)
14. [Deployment and updates](#deployment-and-updates)
15. [Testing checklist](#testing-checklist)
16. [Troubleshooting](#troubleshooting)
17. [Browser support](#browser-support)
18. [Known limitations](#known-limitations)
19. [Roadmap](#roadmap)
20. [Version history](#version-history)
21. [License](#license)
22. [النسخة العربية](#-النسخة-العربية)

---

## Overview

Most small cafés lose time in the rush hour: queues at the register, order details lost in conversation, stock that runs out unnoticed, and sales scattered across paper.

**Orders System Plus** removes those problems with four connected screens that share one database:

| Screen | Page | Who uses it | Theme |
|---|---|---|---|
| Customer ordering | `order.html` | Guests, via a QR code on the table (no account) | Light |
| Cashier | `cashier.html` | Cashier (or admin) | Light |
| Barista | `barista.html` | Barista, cashier or admin | Dark |
| Admin | `index.html` | Shop owner / manager | Dark |

There is **no custom server**. The pages are static files; all data, authentication and business rules live in [Supabase](https://supabase.com) (Postgres, Auth, Row Level Security and SQL functions).

## Editions

| | Standard | **Plus** (this repo) |
|---|:---:|:---:|
| Admin panel (orders, items, categories, settings) | ✅ | ✅ |
| Cashier screen with stock, notes and 2 receipts | ✅ | ✅ |
| Excel / CSV export, analytics views | ✅ | ✅ |
| Customer ordering by QR (no account) | — | ✅ |
| Cashier approval of customer orders | — | ✅ |
| Barista screen with "Ready" button | — | ✅ |
| Live order status for the customer | — | ✅ |
| Geofenced ordering area | — | ✅ |
| Printable table QR codes | — | ✅ |

## Screenshots

> Add your screenshots to `docs/screenshots/` and keep these paths.

| Customer | Cashier |
|---|---|
| ![Customer ordering](docs/screenshots/customer.png) | ![Cashier](docs/screenshots/cashier.png) |

| Barista | Admin |
|---|---|
| ![Barista](docs/screenshots/barista.png) | ![Admin](docs/screenshots/admin.png) |

## Features

### Customer (`order.html`)
- Opens from a table QR code (`order.html?t=5` pre-fills the table number). No sign-up, no app install.
- Browse categories and sub-categories. Each item shows **Available / Unavailable only** — real stock quantities are never sent to the customer's device.
- Per-item notes ("no sugar") and an order note; optional name and phone.
- **Geofence:** ordering opens only inside the area set by the admin; otherwise the customer sees *"You are outside the ordering area"*.
- Live status page: *Waiting for the cashier → Preparing → Ready* (or *Cancelled*). The page remembers the order for 12 hours, so a refresh does not lose it.
- Arabic / English, right-to-left / left-to-right.

### Cashier (`cashier.html`)
- Three-panel layout: categories (with images) · sub-categories and items · current order.
- Shows **available stock** on every item (stock minus what is already in the current order); out-of-stock items are disabled and low stock is highlighted.
- Prices are **tax-inclusive**: the total is simply price × quantity, with no tax or service lines.
- Notes per line and per order, customer name and phone.
- **Customer orders drawer:** counter badge, sound alert, distance of the customer from the shop, *Approve & print* or *Reject*.
- Saves and prints **two receipts** (80 mm): a customer receipt and a barista ticket. `Enter` saves the order.
- Installable as its own PWA.

### Barista (`barista.html`)
- Large cards for every approved order that is not ready: order number, table, customer, items, notes (large text), minutes waiting.
- One tap on **Ready** updates the customer's phone. Sound alert for new orders.

### Admin (`index.html`)
- **Orders:** date-range filter, status, table, customer, items with notes, totals (approved and ready orders only), **Excel export** (two sheets: `Orders`, `Lines`).
- **Items:** add/edit/disable, price, category, stock tracking, low-stock alert level, search and filter, CSV export.
- **Categories:** two-level tree, sort order, category images (auto-resized), enable/disable, **bulk import** from pasted Excel cells, CSV or XLSX.
- **Settings:** shop name, currency, receipt footer, accept online orders on/off, **ordering area** (location and radius), and a **QR code generator** that opens a printable sheet with one code per table.
- Dark theme with brick and baby-blue palette; Arabic / English.

## How it works

### Architecture

```mermaid
flowchart LR
  subgraph Browser["Browser — static PWA pages"]
    C["order.html<br/>Customer"]
    K["cashier.html<br/>Cashier"]
    B["barista.html<br/>Barista"]
    A["index.html<br/>Admin"]
  end
  C & K & B & A --> SDK["supabase-js"]
  SDK --> AUTH[("Supabase Auth")]
  SDK --> API["REST + RPC (PostgREST)"]
  API --> DB[("Postgres<br/>tables · views · RLS · functions")]
```

### Order flow (customer order)

```mermaid
sequenceDiagram
  actor Customer
  participant Page as order.html
  participant DB as Supabase (RPC)
  participant Cashier as cashier.html
  participant Barista as barista.html
  Customer->>Page: Scan table QR (?t=5)
  Page->>DB: customer_menu()
  Page->>DB: check_location(lat, lng, accuracy)
  DB-->>Page: allowed
  Customer->>Page: Add items and notes, press Send
  Page->>DB: submit_customer_order(...)
  DB-->>Page: order_no + secret token (pending)
  loop every 5 s
    Cashier->>DB: poll pending orders
  end
  Cashier->>DB: approve_order(id)
  DB-->>Cashier: order lines (stock deducted)
  Cashier->>Cashier: print customer receipt + barista ticket
  Barista->>DB: set_order_ready(id)
  loop every 4 s
    Page->>DB: track_order(token)
  end
  DB-->>Page: status = ready
```

### Order status lifecycle

```mermaid
stateDiagram-v2
  [*] --> pending: customer submits
  [*] --> accepted: cashier creates an order
  pending --> accepted: approve_order (stock deducted)
  pending --> rejected: reject_order
  accepted --> ready: set_order_ready
  ready --> [*]
  rejected --> [*]
```

Stock is deducted **when the order is accepted**, inside a single database transaction with row locks, so two cashiers cannot sell the last unit twice.

## Tech stack

- **Front end:** HTML, CSS, vanilla JavaScript (ES modules, no build step, no framework).
- **Back end:** Supabase — Postgres, Auth, Row Level Security, SQL (PL/pgSQL) functions exposed as RPC.
- **Hosting:** any static host (GitHub Pages, Netlify, Cloudflare Pages).
- **PWA:** web app manifests + service worker (network-first with offline shell cache).
- **Libraries loaded from CDN:**
  - `@supabase/supabase-js` 2.45.4 (jsDelivr) — always.
  - SheetJS 0.18.5 (cdnjs) — only when exporting or importing Excel.
  - qrcode-generator 1.4.4 (cdnjs) — only when generating table QR codes.

## Project structure

```text
.
├── index.html                 Admin
├── cashier.html               Cashier
├── barista.html               Barista
├── order.html                 Customer ordering (QR)
├── manifest.webmanifest       PWA manifest (admin)
├── cashier.webmanifest        PWA manifest (cashier)
├── service-worker.js          Shell cache + install support (bump VERSION on every release)
├── icons/                     App icons (192 / 512)
├── css/
│   ├── styles.css             Design tokens, dark + light themes, shared components
│   ├── cashier.css            POS layout and 80 mm print rules
│   ├── customer.css           Customer page
│   └── barista.css            Barista cards
├── js/
│   ├── config.js              Supabase URL + publishable key  (edit this)
│   ├── db.js                  Supabase client
│   ├── auth.js                Sign-in, roles, session
│   ├── i18n.js                Arabic / English dictionary, direction switching
│   ├── ui.js                  Helpers: DOM builder, toast, dialog, CSV, image resize, beep
│   ├── app.js                 Admin entry point and tabs
│   ├── orders.js              Admin: orders list + Excel export
│   ├── items.js               Admin: items and stock
│   ├── categories.js          Admin: categories, images, bulk import
│   ├── settings.js            Admin: shop settings
│   ├── geo-settings.js        Admin: ordering area form + validation
│   ├── qr.js                  Admin: printable table QR codes
│   ├── cashier-app.js         Cashier entry point
│   ├── pos-state.js           Cashier state, stock availability, totals
│   ├── pos-menu.js            Cashier categories and item tiles
│   ├── pos-cart.js            Current order, notes, save
│   ├── pos-receipt.js         Customer receipt + barista ticket
│   ├── pos-incoming.js        Customer orders drawer (approve / reject)
│   ├── barista-app.js         Barista queue
│   ├── customer-app.js        Customer menu, cart, submit, location gate
│   ├── customer-track.js      Customer order tracking
│   └── customer-geo.js        Browser geolocation + server check
├── supabase/
│   ├── schema.sql             Full database for a NEW project
│   ├── update-cashier.sql     Upgrade: notes, category images, create_order
│   ├── update-online-orders.sql  Upgrade: customer orders, barista, statuses
│   └── update-geofence.sql    Upgrade: ordering area
├── README.md
└── README-AR.md               Arabic setup guide
```

## Database

### Tables

| Table | Purpose |
|---|---|
| `profiles` | One row per user with a role: `admin`, `cashier` or `barista` (created automatically, default `cashier`). |
| `settings` | Single row (`id = 1`): shop name, currency, receipt footer, `accept_online_orders`, geofence (`geo_enabled`, `shop_lat`, `shop_lng`, `geo_radius_m`). |
| `categories` | Two-level tree (`parent_id`), sort order, active flag, `image_data` (small JPEG as text). |
| `items` | Name, price (tax-inclusive), category, active flag, stock tracking, `stock_qty`, `low_stock_at`. |
| `customers` | Name and unique phone number. |
| `orders` | `order_no`, totals, `status`, `source`, `table_label`, guest name/phone, `public_token`, `geo_distance_m`, notes, timestamps. |
| `order_items` | Line items. **Name and unit price are copied at sale time** so reports never change when prices change. |

### Views (for analysis)

| View | Content |
|---|---|
| `v_sales_lines` | One row per sold line: date (Africa/Cairo), item, category, price, quantity, line total, customer, note, source, table, status. Only `accepted` and `ready` orders. |
| `v_monthly_item_summary` | Quantity and revenue per item per month. |

### Functions (RPC)

| Function | Who can call it | What it does |
|---|---|---|
| `create_order` | cashier, admin | Saves a cashier order: re-prices from the database, locks items, checks and deducts stock, stores everything atomically, returns the receipt data. |
| `customer_menu` | anyone | Menu with **available / unavailable** flags (no quantities) and whether location is required. |
| `check_location` | anyone | Returns only `allowed: true/false` for a position. The shop location is never sent to the client. |
| `submit_customer_order` | anyone | Validates open status, location, quantities and limits; stores a `pending` order **without** touching stock; returns order number and secret token. |
| `track_order` | anyone with the token | Status and lines of one order. |
| `approve_order` | cashier, admin | Deducts stock, links the customer, sets `accepted`, returns receipt data. |
| `reject_order` | cashier, admin | Rejects a pending order. |
| `set_order_ready` | barista, cashier, admin | Marks an accepted order as `ready`. |
| `is_admin`, `has_role`, `handle_new_user`, `geo_check` | internal | Role checks, profile creation trigger, Haversine distance check. |

## Security model

- **No secrets in the front end.** `config.js` contains only the project URL and the **publishable** key. Never put a `secret` / `service_role` key in this repository.
- **Row Level Security everywhere.** Settings, categories and items are readable by signed-in users and writable by admins only. Orders and customers cannot be written directly — only through the functions above.
- **Anonymous visitors cannot read any table.** They can execute exactly four functions: `customer_menu`, `check_location`, `submit_customer_order`, `track_order`.
- **Prices always come from the database**, never from the browser.
- **Customer orders need cashier approval** and are capped at 40 pending orders at a time, 30 lines per order, 20 units per line, with field-length limits.
- **Order tracking uses a long random token** stored on the customer's device (kept for 12 hours).
- **Geofence is verified on the server** at page open and again on submit. The browser supplies the coordinates, so a determined person with a fake-GPS tool could still bypass it; cashier approval remains the main control. The server grants up to 30 m of tolerance for GPS accuracy.
- Staff accounts are managed in Supabase Auth. Use one account per employee.

## Quick start

### Prerequisites
- A free [Supabase](https://supabase.com) account.
- A static host (GitHub Pages, Netlify or Cloudflare Pages) with HTTPS — required for PWA install and geolocation.
- Chrome or Edge on the cashier device.

### 1. Create the database
1. Create a Supabase project (choose a region close to your users).
2. Open **SQL Editor → New query**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql) and run it once.

> Existing project? Run the upgrade files in order instead: `update-cashier.sql` → `update-online-orders.sql` → `update-geofence.sql`. Each file is safe to run more than once and never deletes data.

### 2. Create users and roles
1. **Authentication → Users → Add user** for each person (admin, cashier, optionally barista). Turn **off** public sign-ups under *Authentication → Sign In / Providers*.
2. Promote the admin (replace the email):

```sql
insert into public.profiles (id, role)
select id, 'admin' from auth.users where email = 'YOUR-ADMIN-EMAIL'
on conflict (id) do update set role = 'admin';
```

3. Optional barista account:

```sql
insert into public.profiles (id, role)
select id, 'barista' from auth.users where email = 'BARISTA-EMAIL'
on conflict (id) do update set role = 'barista';
```

New Supabase projects do not grant table access automatically. `schema.sql` already includes the required `GRANT` statements; if you add tables or functions later, add grants too.

### 3. Connect the pages
Edit `js/config.js`:

```js
export const SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_...";   // the Publishable key — never the secret key
```

### 4. Deploy
- **GitHub Pages:** push to a repository → *Settings → Pages → Deploy from branch → main / root*.
- **Netlify:** drag the folder onto app.netlify.com/drop.

Use a **fixed domain from day one**: the printed table QR codes contain your URL.

### 5. First run
1. Open `index.html`, sign in as admin.
2. **Categories → Import** to paste your categories, then **Items** to add items and stock.
3. **Settings:** set the shop name, currency and receipt footer. Stand in the middle of the shop, press **Use my current location**, choose a radius (30 m or more), enable the ordering area and save.
4. **Settings → Table QR codes:** enter the number of tables and print the sheet.
5. Install the cashier app from `cashier.html` (browser install icon, or *Add to Home Screen*).

## Configuration

| Setting | Where | Notes |
|---|---|---|
| Supabase URL and key | `js/config.js` | Publishable key only. |
| Shop name, currency, footer | Admin → Settings | Used on receipts and the customer page. |
| Accept customer orders | Admin → Settings | Switch off to close online ordering instantly. |
| Ordering area | Admin → Settings | Latitude, longitude, radius 5–5000 m. Cannot be enabled without coordinates. |
| Colors | `css/styles.css` (`:root`, `:root.light`) | `--brick` and `--sky` drive the palette. |
| Texts and languages | `js/i18n.js` | Add keys to both `ar` and `en`. |
| Release number | `service-worker.js` → `VERSION` | **Increase on every release** so devices fetch the new files. |

### Roles

| Capability | Customer | Barista | Cashier | Admin |
|---|:---:|:---:|:---:|:---:|
| Browse menu, place customer order, track it | ✅ | | | |
| Mark order ready | | ✅ | ✅ | ✅ |
| Create orders, approve / reject customer orders | | | ✅ | ✅ |
| Manage items, categories, settings, export | | | | ✅ |

## Printing setup

- Receipts are laid out for **80 mm thermal paper**; the cashier prints two receipts per order (customer, then barista).
- In the print dialog choose the thermal printer, paper **80 mm**, margins **None**, scale **100 %**, and turn off *Headers and footers*.
- For **silent printing** (no dialog for every order), start the cashier from a shortcut:

```text
chrome.exe --kiosk-printing --app=https://YOUR-DOMAIN/cashier.html
```

  Set the thermal printer as the system default printer. The same flag works with `msedge.exe`.
- If Arabic text prints broken, install the manufacturer's Windows driver and test on the real printer before go-live.

## Data and analytics

- **In the app:** Admin → Orders → *Export Excel* produces a workbook with `Orders` (one row per order) and `Lines` (one row per item sold).
- **In Supabase:** *Table Editor* works like a spreadsheet and exports CSV.
- **For BI tools:** connect Power BI / Excel to the Postgres database (*Project Settings → Database → Connection string*) and use the views `v_sales_lines` and `v_monthly_item_summary`.

Example — today's sales (Cairo time):

```sql
select count(distinct order_no) as orders, sum(line_total) as total
from public.v_sales_lines
where sale_date = (now() at time zone 'Africa/Cairo')::date;
```

## Deployment and updates

1. **Back up** before every update (CSV export of the tables and a copy of the current files).
2. Test on a **separate Supabase project** and a test URL first.
3. Run any new SQL migration on production, then upload the new files.
4. **Increase `VERSION`** in `service-worker.js`.
5. Run the [testing checklist](#testing-checklist), then hard-refresh devices (`Ctrl+Shift+R`).

Migration order for existing installs: `update-cashier.sql` → `update-online-orders.sql` → `update-geofence.sql`. Every new migration must include the `GRANT` statements for the tables and functions it adds.

## Testing checklist

- [ ] Admin: sign in, open all four tabs, save settings.
- [ ] Cashier: create an order with a note and a customer name; both receipts print; stock decreases.
- [ ] Admin: the order appears; Excel export works.
- [ ] Customer (real phone, inside the area): order → cashier approves → barista marks ready → the phone shows *Ready*.
- [ ] Customer outside the area sees *"You are outside the ordering area"*.
- [ ] Security: in the SQL Editor run `set role anon; select count(*) from public.orders;` — it must fail with *permission denied*.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| "Not an admin" / "not allowed" although the password is correct | No row in `profiles`, wrong role, or missing grants | Check the profile role (see *Create users and roles*) and re-run the `GRANT` statements from `schema.sql`. |
| New version does not appear | Cached by the service worker | Increase `VERSION`, hard-refresh, or unregister the service worker in DevTools. |
| Blank page after deploy | A file was not uploaded, or `config.js` is not filled | Open the browser console and compare uploaded files with the tree above. |
| `permission denied` on a new table or function | New objects are not granted automatically | Add `GRANT` for the authenticated role (and `anon` only for the public functions). |
| Customer orders never reach the cashier | Cashier tab in the background, sound blocked, or online ordering switched off | Keep the cashier tab visible on a dedicated device; check *Accept customer orders*. |
| Customer is told they are outside although inside | Weak GPS indoors, permission denied, or radius too small | Increase the radius to 30 m or more; ask the customer to allow location. |
| Receipts print on A4 | Paper size and margins | See [Printing setup](#printing-setup). |
| Everything fails after a week of inactivity (free plan) | Supabase paused the project | Restore it from the dashboard; use a paid plan for production. |

## Browser support

Modern evergreen browsers: **Chrome / Edge 89+**, **Safari 15+**, current Firefox. The code uses ES modules and top-level `await`, so very old browsers show a blank page. Geolocation and PWA installation require HTTPS.

## Known limitations

- Online only: there is no offline mode for the cashier.
- No void/refund for an already accepted order (use the manual SQL procedure from your maintenance guide).
- Cashiers can read all orders through the API (read-only); restrict to the current shift if this matters to you.
- Single shop per Supabase project (no multi-branch).
- Printing uses the browser print dialog; direct ESC/POS printing is not included.
- Order numbers can skip values after a failed save (database sequences are not rolled back).
- Customer location comes from the browser and can be faked with specialised tools.

## Roadmap

- Realtime updates instead of polling; escalating alerts for late approvals.
- Void / refund with stock return; end-of-day (Z) report; dashboard with daily sales and peak hours.
- Captcha and rate limiting for customer orders; rotating secret table codes.
- WhatsApp / SMS notification when an order is ready.
- Item import from Excel; item photos with file storage.
- Recipe-based inventory, discounts and loyalty, online payment, multi-branch, audit log.

## Version history

| Version | Highlights |
|---|---|
| 1.0 | Admin, cashier, receipts, PWA, dark/light themes, Arabic / English |
| 1.1 | Item and order notes, category import, Excel export, category images |
| 1.2 | Customer QR ordering, cashier approval, barista screen, live status |
| 1.3 | Geofenced ordering area (server-verified) |

## License

`[Choose a license and add a LICENSE file — e.g. MIT, or "All rights reserved" for a commercial product.]`

© `[Your name]`

---

<div dir="rtl">

## 🇪🇬 النسخة العربية

### نظرة عامة
**Healthy Drink — Orders System Plus** نظام أوردرات متكامل للمحلات والكافيهات: العميل يطلب من مكانه عبر QR على الطاولة، والكاشير يوافق، والباريستا يجهّز، والعميل يتابع حالة طلبه على موبايله. من غير سيرفر خاص: صفحات ثابتة + قاعدة بيانات Supabase.

### الشاشات
- **العميل (`order.html`):** من غير حساب، يشوف الأصناف «متاحة / غير متاحة» فقط (الكميات لا تظهر له)، ويضيف ملاحظات، ويتابع الحالة لحظيًا.
- **الكاشير (`cashier.html`):** ثلاثة أجزاء (تصنيفات، أصناف، الأوردر الحالي)، المخزون المتاح ظاهر، الأسعار شاملة الضريبة، ملاحظات، إيصالين (للعميل وللباريستا)، ودرج لطلبات العملاء بموافقة أو رفض.
- **الباريستا (`barista.html`):** كروت كبيرة بالأوردرات والملاحظات وزرار «جاهز».
- **الأدمن (`index.html`):** الأوردرات وتصدير Excel، الأصناف والمخزون، التصنيفات (صور واستيراد دفعة واحدة)، والإعدادات (منطقة الطلب وأكواد QR).

### منطقة الطلب
يحدد الأدمن موقع المحل ونصف القطر (مثلًا 40 متر). لو العميل خارج المنطقة تظهر له رسالة **«إنت خارج منطقة الطلب»**. التحقق يتم على السيرفر عند فتح الصفحة وعند إرسال الطلب، مع سماحية لدقة الـ GPS حتى 30 متر.

### التشغيل السريع
1. أنشئ مشروع Supabase، وشغّل `supabase/schema.sql` في SQL Editor.
2. أنشئ المستخدمين من Authentication وعيّن دور الأدمن (الأمر في قسم Quick start).
3. ضع رابط المشروع والمفتاح العام (Publishable) في `js/config.js`.
4. ارفع الملفات على GitHub Pages أو Netlify (HTTPS مطلوب).
5. من الإعدادات: حدد موقع المحل ونصف القطر، ثم اطبع أكواد QR للطاولات.

للتفاصيل بالعربية راجع `README-AR.md`.

### ملاحظات مهمة
- لا تضع مفتاح `secret` أو `service_role` في أي ملف.
- استخدم دومين ثابتًا قبل طباعة أكواد QR.
- ارفع رقم `VERSION` في `service-worker.js` مع كل تحديث.
- للإنتاج الفعلي يُنصح بخطة Supabase مدفوعة (إيقاف المشروع المجاني بعد أسبوع خمول، والنسخ الاحتياطي).

</div>
