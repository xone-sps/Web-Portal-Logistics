# COD Report Feature (ລາຍງານ COD)

ฟีเจอร์รายงาน COD สำหรับลูกค้าที่ล็อกอินแล้ว แสดงสรุปยอดพัสดุ/บิล COD ตามช่วงวันที่
พร้อม drill-down ไปดูรายการบิล COD และรายการพัสดุตามสถานะ และ export เป็น PDF (แบบ preview ก่อนดาวน์โหลด)

> API contract ต้นทางอยู่ที่:
> - `src/utils/SHIPPING_SUMMARY_REPORT_API.md` — สรุปรายงาน
> - `src/utils/COD_BILL_LIST_API.md` — รายการบิล COD
> - `src/utils/SHIPMENT_STATUS_DETAIL_LIST_API.md` — รายการพัสดุตามสถานะ
>
> **ถ้า backend เปลี่ยน contract ให้แก้ไฟล์ MD ด้านบนก่อน แล้วค่อยไล่แก้ไฟล์ตามตารางด้านล่าง**

---

## 1. โครงสร้างไฟล์

| ไฟล์ | หน้าที่ |
|------|---------|
| `src/types/report.ts` | TypeScript interfaces ของ request/response ทั้ง 3 API (+ export payload) |
| `src/api/modules/report.api.ts` | ฟังก์ชันเรียก API (`reportApi.*`) + `savePdfBlob()` สำหรับดาวน์โหลดไฟล์ PDF |
| `src/stores/report/codReportStore.ts` | Pinia store: filter วันที่/pay type, ข้อมูล summary, รายการ drill-down, cursor pagination, export state |
| `src/pages/reportCod/CodReport.vue` | หน้า dashboard หลัก (`/report/cod`) |
| `src/pages/reportCod/CodBillList.vue` | หน้ารายการบิล COD (`/report/cod/bills/:status`) |
| `src/pages/reportCod/ShipmentStatusList.vue` | หน้ารายการพัสดุตามสถานะ (`/report/cod/shipments/:status`) |
| `src/pages/reportCod/ExportPreviewModal.vue` | Modal แสดง preview ก่อนกดดาวน์โหลด PDF (ใช้ร่วมกัน 2 หน้า drill-down) |
| `src/pages/reportCod/reportCodMeta.ts` | Metadata กลาง: label key + สีของ status bucket ทั้ง 6 และ COD bill status |
| `src/router/routes/user.ts` | เพิ่ม route ใต้ group `/report` (ชื่อ route: `report-cod`, `report-cod-bills`, `report-cod-shipments`) |
| `src/components/sidebar.vue` | เพิ่มเมนู "ລາຍງານ COD" (icon `BarChartOutlined`) + logic เลือกเมนู active |
| `src/locales/{lo,en,zh}.ts` | คำแปล section `codReport`, `sidebar.codReport`, `route.codReport*Title` |

---

## 2. Endpoints ที่ใช้

Base: `v2/auth/users/me/reports` (ต่อจาก `VITE_BASE_API_URL` เช่น `https://hal.hal-logistics.la/api`)
ทุก endpoint ใช้ Bearer token ผ่าน axios instance เดิม (`src/plugins/axios.ts` + auth interceptor)

| Endpoint | ใช้ที่หน้า | หมายเหตุ |
|----------|-----------|----------|
| `GET /shipping-summary` | CodReport.vue | params: `start_date`, `end_date` (บังคับ), `shipment_pay_type` (optional — กรองเฉพาะ `shipping_fee_details`) |
| `GET /cod-bills` | CodBillList.vue | params: `status=success\|pending` (บังคับ), วันที่ optional, cursor pagination |
| `GET /cod-bills/export` | ExportPreviewModal | JSON preview ทั้งชุด (ไม่แบ่งหน้า) |
| `GET /cod-bills/export/pdf` | ExportPreviewModal | คืน `application/pdf` (โหลดเป็น blob) |
| `GET /shipments` | ShipmentStatusList.vue | params: `status` = 1 ใน 6 bucket, `start_date`/`end_date` บังคับ |
| `GET /shipments/export` | ExportPreviewModal | รองรับ `shipment_pay_type` เพิ่ม |
| `GET /shipments/export/pdf` | ExportPreviewModal | คืน `application/pdf` (โหลดเป็น blob) |

**Status buckets (6 ค่า):** `processing`, `arrived_status`, `success`, `returned_processing`, `returned_success`, `all_status`
**COD bill status (2 ค่า):** `success` (ชำระแล้ว), `pending` (รอโอน)
**shipment_pay_type (4 ค่า):** `origin_freight_fees`, `destination_freight_fees`, `origin_freight_fees_cod`, `destination_freight_fees_cod`

ข้อควรรู้จาก contract:
- ยอดเงินทุกตัวเป็น integer หน่วย **LAK**
- `shipping-summary` ถูก cache ฝั่ง server ~15 นาที ตัวเลขอาจช้ากว่า real time
- แต่ละ bucket ใช้คอลัมน์วันที่ต่างกัน (`processing` → `start_date_actual`, `arrived_status` → `end_date_actual`, ที่เหลือ → `updated_at`) จึงเทียบข้าม bucket ตรง ๆ ไม่ได้
- `all_status` เป็น bucket ของตัวเอง **ไม่ใช่ผลรวม** ของ 5 bucket อื่น
- Export เป็นแบบ **synchronous 2 ขั้น**: preview JSON → กดปุ่มค่อยโหลด PDF (ไม่ใช่ background job) รายการใหญ่อาจช้า — axios timeout ตั้งไว้ยาวอยู่แล้ว (30 นาที)
- **ตาราง preview ใน `ExportPreviewModal` ต้องแบ่งหน้าฝั่ง client เสมอ** (`pageSize: 50`) — endpoint `/export` ส่งข้อมูลทั้งหมดแบบไม่แบ่งหน้า (เคยเจอ ~30,000 แถว) ถ้าตั้ง `:pagination="false"` browser จะค้างเพราะเรนเดอร์ DOM ทีเดียวทั้งหมด และมี `a-alert` เตือนผู้ใช้อัตโนมัติเมื่อเกิน 1,000 แถวว่าการโหลด PDF อาจใช้เวลานาน
- **Export จำกัดช่วงวันที่สูงสุด 1 เดือน** — ตรวจก่อนยิง API ใน `openExportPreview()` ของทั้ง 2 หน้า drill-down ผ่าน helper `isExportRangeAllowed()` (`reportCodMeta.ts`): ต้องเลือกวันที่ครบทั้ง 2 ช่อง และ `end - start ≤ 1 เดือน` ไม่ผ่านจะขึ้น `message.warning` (คีย์แปล `codReport.exportRangeLimit`) และไม่เปิด modal — ถ้าจะเปลี่ยนลิมิต แก้ตัวเลขใน helper นี้ที่เดียว
- **⚠️ `data[]` ของ `/shipments` — response จริงต่างจาก contract MD**: ไฟล์ `SHIPMENT_STATUS_DETAIL_LIST_API.md` บอกว่าเป็น v1 orders card shape (`shipment_number`, `receiver_customer`, `total_freight`, `start_date_actual`) แต่ **ของจริง** ส่งฟิลด์แบบเดียวกับ COD bill card:
  `date`, `bill_number`, `receiver.{name,tel}`, `start_branch`/`end_branch` `{id,name}`, `tracking_status_text`, `latest_tracking`, `tracking_status_step`, `shipment_status_id`, `end_date_actual`, `total_price`
  (ไม่มี freight รายแถว — freight มีเฉพาะใน `summary`) — type จริงอยู่ที่ `ShipmentStatusItem` ใน `src/types/report.ts` ถ้า backend เปลี่ยนอีกให้แก้ที่ type นี้ + `columns` ใน `ShipmentStatusList.vue`

---

## 3. Flow การทำงาน

```
Sidebar "ລາຍງານ COD"
  └─ /report/cod (CodReport.vue)
       ├─ filter: start_date / end_date / shipment_pay_type → fetchShippingSummary()
       ├─ การ์ด COD summary
       │    ├─ "ບິນ COD ທີ່ສຳເລັດ"   → คลิก → /report/cod/bills/success
       │    └─ "ບິນ COD ຍັງບໍ່ສຳເລັດ" → คลิก → /report/cod/bills/pending
       ├─ ตาราง status bucket 6 แถว → "ເບິ່ງລາຍລະອຽດ" → /report/cod/shipments/:status
       └─ การ์ด freight summary (แสดงอย่างเดียว ไม่ drill-down)

/report/cod/bills/:status (CodBillList.vue)
  ├─ ใช้ช่วงวันที่จาก store ร่วมกับหน้าหลัก
  ├─ summary header (จำนวนบิน + ยอดรวม) + ตาราง + cursor pagination
  └─ ปุ่ม Export → ExportPreviewModal → ดู preview → "ດາວໂຫຼດ PDF"

/report/cod/shipments/:status (ShipmentStatusList.vue)
  └─ โครงเดียวกับ CodBillList แต่ summary เป็น quantity/freight/price
```

State ทั้งหมดอยู่ใน `useCodReportStore` — ช่วงวันที่ถูกแชร์ระหว่างหน้าหลักกับหน้า drill-down
เพื่อให้ตัวเลข **reconcile** กัน (ยอดในหน้า list ต้องตรงกับการ์ดในหน้า summary)

---

## 4. วิธีแก้ไขที่พบบ่อย

### เพิ่ม/แก้คอลัมน์ตาราง
- หน้า list: แก้ `columns` computed ใน `CodBillList.vue` / `ShipmentStatusList.vue`
- หน้า export preview: แก้ `columns` ใน `ExportPreviewModal.vue`
- อย่าลืมเพิ่มคีย์แปลใน `codReport` section ของ `lo.ts` / `en.ts` / `zh.ts` ให้ครบทั้ง 3 ไฟล์

### เพิ่ม status bucket ใหม่
1. เพิ่มค่าใน type `ShipmentStatusBucket` (`src/types/report.ts`)
2. เพิ่มแถวใน `statusBucketMeta` (`src/pages/reportCod/reportCodMeta.ts`) — กำหนด `labelKey` + `color`
3. เพิ่มคำแปล `codReport.statusXxx` ทั้ง 3 locale

### แก้ endpoint / เพิ่ม parameter
- แก้ที่ `src/api/modules/report.api.ts` + type ใน `src/types/report.ts`
- ถ้า parameter เป็น filter ใหม่ ให้เพิ่ม state ใน store แล้วส่งผ่าน action ที่เกี่ยวข้อง

### แก้ค่า default ของ filter
- ช่วงวันที่ default (30 วันย้อนหลัง): แก้ใน `state()` และ `resetFilters()` ของ `codReportStore.ts`
- `per_page` default (20): แก้ `emptyPagination()` ใน store

### เปลี่ยนชื่อไฟล์ PDF ที่ดาวน์โหลด
- แก้ใน action `downloadCodBillsPdf` / `downloadShipmentsPdf` ของ store (รูปแบบปัจจุบัน: `cod-bills-<status>-<start>-<end>.pdf`)

---

## 5. สิ่งที่ควรระวัง

- **Pagination เป็นแบบ cursor** (ไม่มีเลขหน้ารวม) — ใช้ component กลาง `src/components/Pagination.vue`
  ซึ่งดึง cursor จาก `next_page_url`/`prev_page_url` แล้ว emit กลับมา; store จะ track `currentPage` เองเพื่อคำนวณลำดับแถว
- **การเปลี่ยน status ใน URL** (`:status`) มี `watch` ใน 2 หน้า drill-down เพื่อ refetch อัตโนมัติ
- ค่า `settlement_status` เป็นข้อความภาษาลาวจาก server (`ຊຳລະແລ້ວ` / `ຍັງບໍ່ໄດ້ຊຳລະ`) — สีของ tag ในหน้า list อิงจาก `status` param แต่ใน modal preview อิงจากข้อความตรง ๆ
- Error ทุก request แสดงผ่าน `notification.error` (ant-design-vue) ใน store ไม่ต้อง handle ซ้ำในหน้า
- ถ้า user ไม่มี customer ผูกกับบัญชี ตัวเลขทั้งหมดจะเป็น 0 (ตาม contract) — UI แสดง 0 ปกติ ไม่ใช่ error
