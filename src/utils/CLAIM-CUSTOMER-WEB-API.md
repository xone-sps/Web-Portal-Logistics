# Claim API — Customer Contract (สำหรับทำเว็บลูกค้า) · v2

เอกสาร API **ทุกตัวที่ `hal-logistics-customer-flutter-app` เรียกจริง** ในฟีเจอร์เคลม (claim / "ແຈ້ງບັນຫາ")
เขียนเพื่อให้เอาไปทำ **เว็บฝั่งลูกค้า** ได้โดยไม่ต้องเปิดโค้ด Flutter

**ตรวจจากโค้ดจริงเมื่อ 2026-09-29** (v1 = 2026-08-17 — ของใหม่ตั้งแต่นั้นอยู่ใน §0)

| ฝั่ง | ไฟล์ |
|---|---|
| Client (ตัวเรียก) | `hal-logistics-customer-flutter-app/lib/halExpress/features/claim/data/claim_gateway.dart` |
| Client (ตัวแปลง response) | `.../claim/data/claim_repository.dart` |
| Client (ประกอบ payload หลายบิล) | `.../claim/view_models/file_claim_view_model.dart` → `submitDrafts()` |
| Backend (route) | `hal-logistics-backend/routes/V1/claim-api.php` |
| Backend (response shape) | `hal-logistics-backend/app/Http/Resources/Claim/*` |
| Backend (validation) | `hal-logistics-backend/app/Http/Requests/Claim/StoreClaimRequest.php` |
| Backend (กติกา) | `app/Services/Claim/{ClaimService,ClaimConfigService,ClaimStatus,ClaimParcelCoverage,ClaimFilingWindow}.php` |

> ⚠️ ตัวอย่าง JSON ในเอกสารนี้ **ประกอบขึ้นจาก Resource class จริง** (field ครบตามที่ backend ส่ง) แต่ไม่ใช่ dump จาก server จริง — ค่าเป็นตัวอย่าง

---

## §0 อะไรใหม่ตั้งแต่ v1 (ถ้าเคยอ่านรอบก่อน อ่านแค่ส่วนนี้พอ)

| # | เรื่อง | ผลกับเว็บ |
|---|---|---|
| 1 | **1 เคลม = หลายบิลได้** — `POST /claims` รับ `parcels[N][...]` เพิ่มจากบอดี้แบนเดิม | ฟอร์มต้องรองรับ "เพิ่มบิลอีกใบ" ก่อนกดส่ง · หน้ารายละเอียดต้องวาด `items[]` (§3.6, §3.8, §4.6) |
| 2 | **บอกว่าบิลนี้ถูกเคลมไปแล้ว** — lookup คืน `claim: {state, filed_at}` | ก่อนเปิดฟอร์ม ถ้า `claim != null` ให้ขึ้น notice ว่ากำลังดำเนินการอยู่ (แต่ **ไม่บล็อก**) (§3.3, §4.7) |
| 3 | **ฝั่งผู้รับก็เคลมได้** — picker ต้องยิง 2 รอบ `type=send` + `type=receive` | ไม่งั้นผู้รับจะไม่เห็นพัสดุขาเข้าของตัวเองเลย (§3.2) |
| 4 | **หน้าต่างเวลาเคลม (filing window)** — lookup คืน `filing_window` ต่อ kind, เกินกำหนด = 400 | เกรย์ปุ่ม lost/damaged ตามที่ server บอก อย่าให้กรอกเสร็จแล้วค่อยโดนปฏิเสธ (§3.3, §4.5) |
| 5 | **สถานะเป็นของ "บิล" ไม่ใช่ของ "เคลม"** — เพิ่ม `outcome`, `is_closed`, `parcels` tally | เคลม 3 บิล จ่าย 1 ปฏิเสธ 1 ค้าง 1 ได้พร้อมกัน → ป้ายสถานะเดียวเอาไม่อยู่ (§4.2) |
| 6 | config เปลี่ยนโครง: `fault_location` หายไป → `liable_party` / `liable_party_kind`, เพิ่ม `outcomes`, `claimant_role`, `intake.filing_window` | อย่าอ้าง key เดิม (§3.1) |
| 7 | `mapping` เหลือ 12 สถานะ (เดิมเอกสารเขียน 15) | สถานะที่ไม่อยู่ใน map = ไม่มีคำให้ลูกค้า → render กลางๆ (§4.1) |

---

## §1 พื้นฐานที่ต้องรู้ก่อนเขียนโค้ดบรรทัดแรก

### 1.1 Base URL

```
production   https://hal.hal-logistics.la/api
dev/test     https://hal-test.hal-logistics.la/api
local        http://halogistics.test/api        (nginx เสิร์ฟ backend repo อยู่แล้ว)
```
ค่าใน Flutter อยู่ที่ `lib/apis/help_api.dart` → `baseUrl` + `endPoint = "$baseUrl/api"`
ทุก path ในเอกสารนี้เขียนแบบ **ต่อท้าย `endPoint`** เช่น `GET /claims` = `GET https://hal.hal-logistics.la/api/claims`

### 1.2 Headers — มีกับดัก 2 ข้อ

```http
Authorization: Bearer <access_token>
Accept: application/json
Locale: lo                      # ⚠️ ชื่อ header คือ Locale ไม่ใช่ Accept-Language
Content-Type: application/json  # ใส่เฉพาะตอนส่ง JSON body; multipart ห้ามตั้งเอง
```

**กับดัก 1 — ชื่อ header**: middleware `Localization` อ่าน `Locale` เท่านั้น ส่ง `Accept-Language` ไป = ได้ภาษา default เงียบๆ

**กับดัก 2 — ค่าที่ยอมรับ**: ต้องเป็น `en` / `lo` / `zh` เท่านั้น ค่าอื่น (เช่น `la`, `th`) → **403 ทุก request** ไม่ใช่ fallback
เว็บควร default เป็น `lo` เมื่อผู้ใช้ยังไม่เลือกภาษา (Flutter ทำแบบนี้หลังเจอบั๊กจริง — ดู comment ใน `claim_gateway.dart`)

### 1.3 Response envelope

ทุก endpoint สาย `/claims` ห่อด้วย `ExtendResponseTrait` (`app/Traits/ExtendResponseTrait.php`):

```json
{
  "error": false,
  "message": "ດຶງຂໍ້ມູນສຳເລັດ",
  "code": 200,
  "data": { }
}
```

### 1.4 HTTP status ที่ต้อง handle

| Status | ความหมาย | เว็บควรทำอะไร |
|---|---|---|
| 200 / 201 | สำเร็จ (POST คืน **201** ได้) | ⚠️ ต้องถือว่า 201 = สำเร็จ ไม่งั้นจะโชว์ error ทั้งที่เคลมถูกสร้างแล้ว ผู้ใช้กดซ้ำ → โดนปฏิเสธ "บิลนี้มีเคลมอยู่แล้ว" |
| 400 | ปฏิเสธเชิงธุรกิจ (ยกเลิกไม่ได้แล้ว / บิลมีเคลมค้าง / เลยกำหนดเคลม / บิลซ้ำในคำขอเดียว) | โชว์ `message` จาก server ตรงๆ |
| 401 | token หมดอายุ | เด้งไป login |
| 403 | ไม่มีสิทธิ์กับบิล/เคลมนี้ **หรือ** ส่ง `Locale` ผิด | โชว์ `message`; ถ้าเจอ 403 ทุก endpoint ให้เช็ค header ก่อน |
| 404 | ไม่พบบิล / ไม่พบไฟล์ | โชว์ `message` |
| 413 | ไฟล์ใหญ่เกิน — **nginx ตอบเอง เป็น HTML ไม่ใช่ JSON** | อย่าพยายาม parse; โชว์ข้อความ "ไฟล์ใหญ่เกินไป" ของเว็บเอง |
| 422 | validation ไม่ผ่าน | map `body.errors` ลง field (คีย์อาจเป็น `parcels.0.images` — ดู §4.6) |

> `204` ที่เห็นในโค้ด Flutter **ไม่ใช่ของ server** — เป็น sentinel ฝั่ง client (`BaseApi.noResponse()`) เมื่อ network ล้ม/timeout เว็บใช้ try-catch ปกติแทน

### 1.5 Auth

```http
POST /sign-in
Content-Type: application/x-www-form-urlencoded

tel=52203575&password=xxxxxxxx
```

**⚠️ endpoint นี้ไม่ได้ห่อ envelope** — คืน passport password-grant ดิบ + ฟิลด์เสริม:

```json
{
  "token_type": "Bearer",
  "expires_in": 31536000,
  "access_token": "eyJ0eXAiOi...",
  "refresh_token": "def502...",
  "authUser": { "id": 22, "name": "BeeBee", "user_tel": "52203575" },
  "must_reset_password": false
}
```

- ผิดรหัส → **422** `{"errors": "ເບີໂທ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ"}`
- เป็น password grant ล้วน **ไม่มี OTP / Firebase มาขวาง**
- เก็บ `access_token` แล้วแนบ `Authorization: Bearer` ทุก request
- **เบอร์ใน token คือสิทธิ์ทั้งหมดของฟีเจอร์นี้** — เคลมได้เฉพาะบิลที่ตัวเองเป็นผู้ส่งหรือผู้รับ, อ่านเคลมได้เฉพาะของตัวเอง

---

## §2 ตารางสรุป endpoint ที่ลูกค้าใช้

| # | Method | Path | ใช้ตอนไหน | Body |
|---|---|---|---|---|
| 1 | POST | `/sign-in` | login | form |
| 2 | GET | `/claims/config` | โหลดครั้งเดียวตอนเข้าฟีเจอร์ (cache ทั้ง session) | — |
| 3 | GET | `/v1/auth/users/me/shipments/orders` | หน้าเลือกพัสดุ — **ยิง 2 รอบ** (`type=send`, `type=receive`) | query |
| 4 | GET | `/claims/shipments/{shipment_number}` | **ด่านตรวจสิทธิ์** ก่อนเปิดฟอร์ม (ต่อ 1 บิล) | — |
| 5 | GET | `/claims/payout-accounts` | เลือกบัญชีรับเงิน | — |
| 6 | POST | `/claims/payout-accounts` | เพิ่มบัญชีใหม่ | multipart |
| 7 | POST | `/claims` | ยื่นเคลม (1 หรือหลายบิล) | multipart |
| 8 | GET | `/claims` | รายการเคลมของฉัน | query |
| 9 | GET | `/claims/{id}` | รายละเอียดเคลม | — |
| 10 | GET | `/claims/{id}/attachments/{attId}` | โหลดรูปหลักฐาน (คืน **bytes**) | — |
| 11 | POST | `/claims/{id}/attachments` | ส่งเอกสารเพิ่มตามที่ จนท. ขอ | multipart |
| 12 | POST | `/claims/{id}/cancel` | ยกเลิกเคลมของตัวเอง | JSON |

ทุกตัวที่ขึ้นต้น `/claims` อยู่ใน group `middleware: ['auth:api', 'localization']`

> **13** `POST /claims/{id}/items` — เพิ่มบิลเข้าเคลมที่ **เปิดอยู่แล้ว** (ลูกค้าเจ้าของเคลมมีสิทธิ์ทำได้ ดู `permissions.add_parcel` ในหน้ารายละเอียด)
> **แอปลูกค้ายังไม่เรียกตัวนี้** — เว็บเฟสแรกทำตามแอปคือไม่ต้องมี ถ้าจะทำ: `multipart` ฟิลด์เดียวกับบิลเดียวใน §3.6 แบบ A (`shipment_id`, `claim_kind`, `claimed_amount`, `description`, `images[]` — ไม่มี `payee_*` เพราะเคลมถามไปแล้ว) และถูกปฏิเสธเมื่อเคลมปิดไปแล้ว

---

## §3 รายละเอียดรายตัว

### 3.1 `GET /claims/config` — โหลดก่อนวาดอะไรทั้งนั้น

**ห้าม hardcode enum / label / เพดานไฟล์ / กติกาเวลา ในเว็บ** — 3 front-end + 1 app แสดงเคลมเดียวกันให้ลูกค้า/สาขา/เจ้าหน้าที่ ถ้าแต่ละตัวถือคำของตัวเองจะเพี้ยนกันแน่นอน (นี่คือเหตุผลที่ endpoint นี้มีอยู่ — `ClaimConfigService`)

Response (`data`):

```json
{
  "claim_kind":        [{ "value": "lost", "label": "..." }, { "value": "damaged", "label": "..." }],
  "liable_party":      [{ "value": "...", "label": "..." }],
  "liable_party_kind": [{ "value": "company", "label": "..." }, { "value": "sorting_centre", "label": "..." },
                        { "value": "branch", "label": "..." }, { "value": "vehicle_line", "label": "..." }],
  "valuation_basis":   [{ "value": "cod", "label": "..." }, { "value": "receipt", "label": "..." }],
  "claimant_role":     [{ "value": "sender", "label": "..." }, { "value": "receiver", "label": "..." }, { "value": "both", "label": "..." }],
  "intake_channel":    [{ "value": "customer", "label": "..." }, { "value": "staff", "label": "..." }],
  "payment_method":    [{ "value": "cash", "label": "..." }, { "value": "transfer", "label": "..." }],

  "statuses": {
    "staff": [{ "value": "pending", "label": "..." }, "... 12 ตัว"],
    "customer": [
      { "value": "received",        "label": "ຮັບເລື່ອງແລ້ວ" },
      { "value": "action_required", "label": "ຕ້ອງການຂໍ້ມູນເພີ່ມ" },
      { "value": "under_review",    "label": "ກຳລັງກວດສອບ" },
      { "value": "approved",        "label": "ອະນຸມັດແລ້ວ" },
      { "value": "paid",            "label": "ຈ່າຍແລ້ວ" },
      { "value": "declined",        "label": "ປະຕິເສດ" }
    ],
    "mapping": {
      "pending": "received",          "accepted": "under_review",
      "contacted": "under_review",    "assessed": "under_review",
      "submitted": "under_review",    "in_approval": "under_review",
      "waiting_budget": "under_review","returned_for_fix": "under_review",
      "approved": "approved",         "resolved": "paid",
      "rejected": "declined",         "cancelled": "declined"
    },
    "claimant_cancellable": ["pending", "accepted", "contacted"],
    "action_required_when": { "status": "pending", "and_field_present": "info_request" }
  },

  "outcomes": [
    { "value": "settled", "label": "..." }, { "value": "partly_settled", "label": "..." },
    { "value": "partly_rejected", "label": "..." }, { "value": "rejected", "label": "..." },
    { "value": "cancelled", "label": "..." }
  ],

  "actions": [
    { "value": "create", "label": "..." }, { "value": "add_parcel", "label": "..." },
    { "value": "accept", "label": "..." }, { "value": "request_info", "label": "..." },
    { "value": "info_provided", "label": "..." }, { "value": "contact", "label": "..." },
    { "value": "assess", "label": "..." }, { "value": "release", "label": "..." },
    { "value": "sign_off", "label": "..." }, { "value": "reject", "label": "..." },
    { "value": "submit", "label": "..." }, { "value": "sync", "label": "..." },
    { "value": "dispute", "label": "..." }, { "value": "pay", "label": "..." },
    { "value": "resolve", "label": "..." }, { "value": "cancel", "label": "..." }
  ],

  "intake": {
    "required": ["contact_number", "parcels"],
    "required_per_parcel": ["shipment_id", "description", "claimed_amount", "claim_kind", "images"],
    "accepts_single_parcel_body": true,
    "accepted_image_types": ["jpg", "jpeg", "png"],
    "max_file_bytes": 1048576,
    "bulk": { "columns": ["shipment_number", "claimed_amount"], "max_rows": 500, "preview_endpoint": "claims/parcels/preview",
              "evidence": { "staff_multi_parcel": "claim_or_parcel", "otherwise": "per_parcel" } },
    "filing_window": {
      "lost_min_days": 7, "damaged_min_days": 0, "max_days": 30,
      "measured_from": "bill_created_at", "staff_exempt": true
    },
    "documents_via_attachments_endpoint": true
  }
}
```

**หมายเหตุ**
- ตอนนี้ payload ของ staff กับ customer **เหมือนกัน** (cache แยกกันที่ locale × role) — ถ้าวันหน้ามี field เฉพาะ staff เพิ่ม เว็บลูกค้าก็แค่ไม่อ่าน
- `intake.bulk.*` เป็นของ **หน้าจอ staff** (อัปโหลด Excel หลายร้อยบิล) เว็บลูกค้าไม่ต้องใช้
- backend cache 30 นาที ต่อ (locale × staff/customer) — ฝั่งเว็บ cache ไว้ทั้ง session ได้ (Flutter ทำแบบนั้น) แต่ **ล้าง cache เมื่อผู้ใช้เปลี่ยนภาษา**
- `max_file_bytes` = เพดานที่ **server จริงยอมรับ** (nginx `client_max_body_size`) ไม่ใช่ limit ของ validation (validation คือ 10 MB แต่ไปไม่ถึง) — ถ้า config ยังไม่ตอบ **อย่าเดาสูง** แล้วอัปโหลด; Flutter ปฏิเสธการอัปโหลดไปเลยถ้าไม่รู้เพดาน เพราะ 413 จาก nginx เป็น HTML ที่แสดงให้ผู้ใช้อ่านไม่ได้

---

### 3.2 `GET /v1/auth/users/me/shipments/orders` — รายการพัสดุของฉัน (หน้าเลือกบิล)

endpoint **เก่า** ไม่ใช่สาย `/claims` (ใช้ตัวเดียวกับหน้า tracking)

```
GET /v1/auth/users/me/shipments/orders?status=all_status&type=send&page=1&limit=20&sort_order=desc&q=<คำค้น>
```

| param | บังคับ | หมายเหตุ |
|---|---|---|
| `status` | **ใช่** | ต้องส่ง `all_status` — ถ้าไม่ส่ง backend จะข้าม filter ทั้งบล็อก (`!empty($status)`) แล้วได้บิลคนละชุดกับหน้า tracking |
| `type` | **ใช่** | `send` = บิลที่ฉันส่ง · `receive` = บิลที่ส่งถึงฉัน · **ไม่มีค่า "ทั้งสองฝั่ง"** ถ้าไม่ส่ง default คือ `send` |
| `q` | ไม่ | **ชื่อ `q` ไม่ใช่ `search`** — ส่งชื่อผิด = ค้นหาไม่ทำงานแบบเงียบๆ |
| `page` / `limit` | ไม่ | paginator |
| `sort_order` | ไม่ | `desc` = ใหม่สุดก่อน |

#### ⚠️ ต้องยิง 2 รอบแล้ว merge เอง

ผู้เคลมมีสิทธิ์กับบิล **ทุกใบที่ตัวเองเป็นคู่กรณี** ทั้งขาออกและขาเข้า แต่ endpoint ตอบทีละฝั่ง
ถ้ายิงแค่ `send` → ผู้รับจะเห็นรายการว่างและสรุปว่า "เคลมไม่ได้" (บั๊กจริงที่แอปเพิ่งแก้ไป)

```js
const [sent, received] = await Promise.all([
  listShipments({ type: 'send',    q, page }),
  listShipments({ type: 'receive', q, page }),
])
// dedupe ที่ shipment_number (บิลที่ตัวเองส่งหาตัวเองจะมาทั้งสองฝั่ง)
// sort ใหม่→เก่า ด้วย latest_tracking.created_at ?? created_at
// hasMore = sent.hasMore || received.hasMore
```

กติกาที่แอปใช้ (`ClaimRepository.loadShipments` / `_mergeParcels`):
- ฝั่งไหนพังฝั่งเดียว → **ยังแสดงฝั่งที่สำเร็จ** ไม่ต้องล้มทั้งหน้า
- ฝั่งใดฝั่งหนึ่งได้ 401 → ถือว่า unauthorized ทั้งหน้า
- พังทั้งคู่ → error

Response: envelope เดิม + paginator → **row อยู่ที่ `data.data`** ฟิลด์ที่ picker ใช้จริง:

```json
{
  "id": 123,
  "shipment_number": "VTE18058519248",
  "created_at": "2026-08-01T10:20:00.000000Z",
  "sender_customer": { "name": "ນາງ", "surname": "ບີ", "tel": "52203575" },
  "parcel": { "parcel_category": { "name": "ເອກະສານ" } },
  "latest_tracking": { "message": "...", "created_at": "2026-08-05T09:00:00Z" },
  "label_status": { "status": "delivered", "value": "ສົ່ງສຳເລັດ" }
}
```

`label_status.status` มี 6 ค่า: `delivered` · `split_delivered` · `arrived_date` · `delivering` · `return_to_start_branch` · `customer_cancelled`
(อย่าไปใช้ `success` / `arrived_status` — พวกนั้นเป็นค่าสำหรับ **filter** ไม่ใช่ค่าที่ row ส่งกลับ)

**สำคัญ**: รายการนี้เป็นแค่ *ความสะดวก* ไม่ใช่ *สิทธิ์* — บิลจะเคลมได้จริงหรือไม่ ตัดสินที่ §3.3 เท่านั้น และ `shipment_id` ที่ใช้ยื่นเคลมต้องมาจาก §3.3 เท่านั้น (`id` ใน row นี้ใช้เป็น key ของ UI ได้ แต่อย่าเอาไปยิงตรง)

---

### 3.3 `GET /claims/shipments/{shipment_number}` — ด่านตรวจสิทธิ์ + `shipment_id` + สถานะเคลมของบิล

เรียกก่อนเปิดฟอร์มเสมอ **ต่อ 1 บิล** ทั้งกรณีเลือกจาก picker และกรณีพิมพ์เลขบิลเอง
เคลมหลายบิล = เรียก endpoint นี้หลายรอบ (รอบละใบ ตอนผู้ใช้เลือกบิลนั้น)

```
GET /claims/shipments/VTE18058519248
```

**200** → `data`:

```json
{
  "id": 123,
  "shipment_number": "VTE18058519248",
  "start_branch_id": 1,
  "end_branch_id": 7,
  "pieces": 1,
  "shipment_status_id": 5,
  "cod_amount": "450000.00",
  "insurance_price": "0.00",
  "sender":   { "name": "ນາງ ບີ", "tel": "52203575" },
  "receiver": { "name": "ທ້າວ ເອ", "tel": "20xxxxxxx" },

  "claim": { "state": "under_review", "filed_at": "2026-09-10T08:00:00.000000Z" },

  "filing_window": {
    "measured_from": "2026-09-01",
    "closes_on": "2026-10-01",
    "kinds": {
      "lost":    { "open": true,  "opens_on": "2026-09-08" },
      "damaged": { "open": true,  "opens_on": "2026-09-01" }
    },
    "any_open": true
  },

  "created_at": "2026-09-01T10:20:00.000000Z"
}
```

`data.id` คือ **`shipment_id`** ที่ต้องส่งตอนสร้างเคลม (ฟอร์มมีแค่เลข tracking ใช้ยิงตรงไม่ได้)

#### `claim` — บิลนี้มีเคลมคุ้มอยู่แล้วหรือยัง (ของใหม่)

- `null` = ไม่มีเคลมที่ต้องบอก (ยังไม่เคยเคลม **หรือ** เคลมนั้นยังไม่ถูก "รับเรื่อง")
- ไม่ null = `{ state, filed_at }` โดย `state` เป็น **คำฝั่งลูกค้า** อยู่แล้ว (`received` / `under_review` / `approved` / `paid` / `declined`) → เอา label จาก `config.statuses.customer[]`
- ทำไมมีแค่ 2 คีย์: บิล 1 ใบมี 2 คน แต่เคลมมีเจ้าของคนเดียว — ฝั่งที่ไม่ได้ยื่นมีสิทธิ์รู้แค่ว่า "กล่องนี้กำลังดำเนินการอยู่" ไม่ใช่รายละเอียดเคสของอีกคน (ยอดเงิน, บัญชี, จำนวนบิลในเคส)
- **บอก ไม่ใช่บล็อก** — บิลที่เคลมถูก `declined` ไปแล้วยื่นใหม่ได้ (ลูกค้ากลับมาพร้อมใบเสร็จที่เจ้าหน้าที่ขอ) ตัวที่ปฏิเสธจริงคือ `POST /claims` (400)
- ถ้า `state` เป็นคำที่ config ไม่มี label ให้ → **ไม่ต้องขึ้น notice เลย** ดีกว่าโชว์คำดิบอย่าง `under_review` ให้ลูกค้าอ่าน (แอปทำแบบนี้ — `showAlreadyClaimedNotice`)

#### `filing_window` — เหลือเวลาเคลมกี่วัน แยกตามประเภท

- default: เสียหาย (`damaged`) เคลมได้ตั้งแต่วันแรก · สูญหาย (`lost`) เคลมได้หลังบิลอายุ **7 วัน** (พัสดุที่ยังไม่ถึง = ยังอยู่ระหว่างขนส่ง ไม่ใช่หาย) · ทั้งคู่ปิดที่ **30 วัน** นับจาก **วันที่ออกบิล**
- นับเป็น **วันปฏิทิน** (ตัดที่เที่ยงคืน) ไม่ใช่ 24 ชั่วโมง
- ใช้ `kinds.<kind>.open` **เกรย์ตัวเลือก** ในฟอร์ม + บอกวันที่เปิด (`opens_on`) แทนที่จะให้กรอกจนจบแล้วโดน 422/400
- ตัวเลขใน `config.intake.filing_window` มีไว้เขียนข้อความอธิบาย — **การตัดสินต่อบิลให้ใช้ค่าจาก lookup** เท่านั้น
- เป็น hint ไม่ใช่สิทธิ์: server เช็คซ้ำตอน `POST /claims` เสมอ

**เคสปฏิเสธ — ทั้งหมดโชว์ `message` จาก server ตรงๆ**

| Status | เหตุ |
|---|---|
| 404 | ไม่พบบิล (หรือไม่ใช่ `order_type = normal`) |
| 403 | เบอร์ผู้ใช้ไม่ตรงกับ **ผู้ส่งหรือผู้รับ** ของบิลนี้ (`assertCallerIsAPartyTo`) |
| 400 | เลยกำหนดเคลมทุกประเภทแล้ว (`claim_window_closed` — ข้อความมีวันที่ปิดอยู่ในนั้น) |

> การจับคู่เบอร์ใช้ `TelVariants::of()` (รองรับเบอร์หลายรูปแบบ มี/ไม่มี prefix) — ฝั่งเว็บไม่ต้องทำอะไรเพิ่ม

---

### 3.4 `GET /claims/payout-accounts` — บัญชีรับเงินของฉัน

**200** → `data` เป็น **array ตรงๆ** (ไม่มี paginator) เรียง default มาก่อน:

```json
[
  { "id": null, "source": "cod",   "bank_name": "BCEL", "account_name": "MS BEE",
    "account_number": "0101234567890", "passbook_image": null, "is_default": true },
  { "id": 12,   "source": "saved", "bank_name": "LDB",  "account_name": "MS BEE",
    "account_number": "9900123456", "passbook_image": "images/claim-passbook/abc.jpg", "is_default": false }
]
```

- `source: "cod"` = ดึงมาจากตั้งค่า COD ของลูกค้า → **read-only** (แก้ = ไปเปลี่ยนปลายทางเงิน COD ของเขา) `id` เป็น `null` เพราะไม่ใช่ row ในตารางนี้
- `source: "saved"` = บัญชีที่บันทึกไว้ในสายเคลม แก้/เพิ่มได้
- ถ้ามีบัญชี COD อยู่ ตัว saved จะไม่ถูกทำเป็น default (default ซ้อนสองอัน = เท่ากับไม่มี)
- **1 เคลม = 1 บัญชี** ต่อให้เคลม 5 บิลก็ถามครั้งเดียว (บัญชีต่อบิลจะทำให้เคสเดียวจ่ายคนละคน)

---

### 3.5 `POST /claims/payout-accounts` — เพิ่มบัญชีรับเงิน

`multipart/form-data`

| field | บังคับ | rule |
|---|---|---|
| `bank_name` | ✅ | string ≤ 64 |
| `account_name` | ✅ | string ≤ 191 |
| `account_number` | ✅ | string ≤ 64, `^[0-9 \-]+$` — **ส่งเป็น string** ห้ามแปลงเป็นตัวเลข (เลข 0 นำหน้าจะหาย) |
| `passbook_image` | ⛔ backend nullable / ✅ **แอปบังคับ** | `jpg,jpeg,png` ≤ 10 MB (จริงคือชน `max_file_bytes`) |

backend ปล่อย `passbook_image` เป็น nullable เพราะ endpoint เดียวกันนี้เจ้าหน้าที่ก็ใช้ (รับเรื่องทางโทรศัพท์ ไม่มีรูปสมุดบัญชี)
**ฝั่งลูกค้าให้บังคับที่ UI** เหมือนแอป — เจ้าหน้าที่ตอนจ่ายเงินใช้รูปนี้ตรวจว่าชื่อบัญชีตรงกัน

- สำเร็จ → **บัญชีใหม่กลายเป็น default อัตโนมัติ** (backend ล้าง default เดิมให้)
- ลูกค้าบันทึกได้เฉพาะของตัวเอง — ต่อให้ยัด `contact_number` ในบอดี้ก็ถูก override ด้วยเบอร์ของ token
- 422 → `body.errors` ราย field

---

### 3.6 `POST /claims` — ยื่นเคลม 🔴 หัวใจของฟีเจอร์

`multipart/form-data` · **รับ 2 รูปแบบ ส่งได้แค่แบบเดียวต่อคำขอ**

#### แบบ A — บิลเดียว (บอดี้แบน, ของเดิม ยังใช้ได้)

| field | บังคับ | rule / หมายเหตุ |
|---|---|---|
| `shipment_id` | ✅ | int — ได้จาก §3.3 เท่านั้น |
| `contact_number` | ✅ | `numeric` |
| `contact_name` | — | ≤ 191 |
| `claim_kind` | ✅ | `lost` \| `damaged` (จาก `config.claim_kind`) |
| `claimed_amount` | ✅ | `numeric`, `min:0` — **ส่งเป็น string ตามที่ผู้ใช้พิมพ์** ห้ามผ่าน float |
| `description` | ✅ | ≤ **1000** ตัวอักษร (UI แอปจำกัด 300 — ตั้งใจให้ฟอร์มเป็นตัวคุม ไม่ใช่ server) |
| `images[]` | ✅ | ≥ 1 ไฟล์, `jpg,png,jpeg` |
| `payee_name` / `payee_bank` / `payee_account_no` | ✅ | ≤ 191 / 64 / 64 — `payee_account_no` เป็น **string** |

#### แบบ B — หลายบิลในเคลมเดียว (ของใหม่)

```
contact_number = 52203575
payee_name     = MS BEE          ← ถามครั้งเดียวทั้งเคลม
payee_bank     = BCEL
payee_account_no = 0101234567890

parcels[0][shipment_id]    = 123
parcels[0][claim_kind]     = damaged
parcels[0][claimed_amount] = 450000
parcels[0][description]    = ກ່ອງແຕກ
parcels[0][images][]       = <file>        ← ซ้ำได้หลายไฟล์
parcels[0][images][]       = <file>

parcels[1][shipment_id]    = 456
parcels[1][claim_kind]     = lost
parcels[1][claimed_amount] = 120000
parcels[1][description]    = ບໍ່ໄດ້ຮັບເຄື່ອງ
parcels[1][images][]       = <file>
```

- ส่ง `parcels[...]` แล้ว **ห้ามส่ง** `shipment_id` / `claim_kind` / `claimed_amount` / `description` / `images[]` ระดับบนสุด (validation เป็น `prohibited` → 422)
- ฟิลด์บังคับต่อบิล = `config.intake.required_per_parcel` — **รูปบังคับทุกบิล** สำหรับลูกค้า (ข้อยกเว้น "ส่งเอกสารรวมแทนรูปรายกล่อง" เป็นของ staff ที่ยื่นแทนหลายบิล ไม่ใช่ของเว็บลูกค้า)
- ชื่อ field ต้องมี **index ของบิล** — รูปกล่องที่แตกคือหลักฐานของบิลนั้นบิลเดียว server เก็บแยกตาม index
- `payee_*` และ `contact_number` **ถามครั้งเดียว** ระดับเคลม
- บิลเดียวกันซ้ำในคำขอเดียว → **400** (`claim_parcel_already_in_this_claim`)

> แอปทำ UX แบบ: เลือกบิล → กรอกฟอร์มของบิลนั้น → หน้า "ตรวจสอบ" มีปุ่ม **เพิ่มบิลอีกใบ** (วนกลับไป picker + lookup + ฟอร์มใหม่) → กดส่งครั้งเดียวจบ (`issue_parcel_confirm_screen.dart` → `submitDrafts`)
> `shipment_id` ของแต่ละ entry มาจาก **lookup ของบิลนั้น** เสมอ ไม่ใช่จาก row ใน picker

**สำเร็จ: 200 หรือ 201** → `data` = Claim เต็ม (โครงเดียวกับ §3.8) → เอา `data.id` ไปเปิดหน้ารายละเอียด

**เคสปฏิเสธ**

| Status | เหตุ | หมายเหตุ |
|---|---|---|
| 400 | บิลใดบิลหนึ่งมีเคลมที่ยัง live อยู่ | ข้อความระบุเลขบิล — โชว์ตรงๆ แล้วชี้ว่าบิลไหน |
| 400 | บิลซ้ำในคำขอเดียว / เลยกำหนดเคลม | เหมือนกัน |
| 403 | ไม่ใช่ผู้ส่ง/ผู้รับของบิลใดบิลหนึ่ง | |
| 422 | validation | `body.errors` คีย์เป็น `parcels.0.description` ฯลฯ → §4.6 |
| 413 | ไฟล์ใหญ่เกิน (HTML จาก nginx) | ใช้ข้อความของเว็บเอง |

> ⚠️ คำขอนี้เป็น **all-or-nothing** — บิลใดบิลหนึ่งไม่ผ่าน = ทั้งเคลมไม่ถูกสร้าง ผู้ใช้ต้องรู้ว่าต้องแก้บิลไหน

**⚠️ ต้อง compress รูปก่อนส่ง** — กล้องมือถือ/รูปจากคอมมักใหญ่กว่า `max_file_bytes` (default 1 MB) และ nginx ตอบ 413 เป็น HTML ที่ parse ไม่ได้ ผู้ใช้จะเห็นแค่ "ส่งไม่สำเร็จ" โดยไม่รู้สาเหตุ
แอปใช้ quality steps `[85, 70, 55, 40]` + headroom 0.9 (เผื่อ multipart envelope) + `minWidth/minHeight 1600` และ **หยุดที่สเต็ปแรกที่พอดี** เพราะรูปคือหลักฐาน — บีบจนมองไม่เห็นความเสียหายเท่ากับอัปโหลดเปล่า
ถ้ามีรูปใดบีบไม่ลง → **ยกเลิกทั้งชุด และบอกว่าเป็นรูปของบิลไหน** (เคลม 3 บิลแล้วบอกแค่ "รูปใหญ่เกิน" ผู้ใช้ทำอะไรต่อไม่ถูก)

<details>
<summary>โค้ดตัวอย่างสำหรับเว็บ (canvas resize แทน flutter_image_compress)</summary>

```js
async function fitUnderCeiling(file, ceilingBytes) {
  const target = Math.round(ceilingBytes * 0.9)
  if (file.size <= target) return file

  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)

  for (const q of [0.85, 0.7, 0.55, 0.4]) {
    const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', q))
    if (blob && blob.size <= target) return new File([blob], file.name, { type: 'image/jpeg' })
  }
  return null   // บีบไม่ลง → หยุด อย่าส่ง
}
```

```js
// ประกอบ multipart แบบหลายบิล
const fd = new FormData()
fd.append('contact_number', contactNumber)
fd.append('payee_name', payee.accountName)
fd.append('payee_bank', payee.bankName)
fd.append('payee_account_no', payee.accountNumber)

entries.forEach((entry, i) => {
  fd.append(`parcels[${i}][shipment_id]`, String(entry.lookup.id))   // จาก lookup เท่านั้น
  fd.append(`parcels[${i}][claim_kind]`, entry.claimKind)
  fd.append(`parcels[${i}][claimed_amount]`, entry.claimedAmount)    // string ตามที่พิมพ์
  fd.append(`parcels[${i}][description]`, entry.description)
  for (const f of entry.files) fd.append(`parcels[${i}][images][]`, f)
})
```
</details>

---

### 3.7 `GET /claims` — รายการเคลมของฉัน

```
GET /claims?page=1&per_page=20
```

query อื่นที่ backend รองรับ (ใช้ร่วมกับ staff): `status`, `claim_kind`, `liable_party_kind`, `branch_id`, `from`, `to`, `search`
(`search` = `claim_no` หรือเลขบิลแบบตรงตัว, `from`/`to` กรองที่ **วันที่ยื่น**)

**scope ของลูกค้า** (backend บังคับให้เอง): เห็นเคลมที่เป็นของตัวเอง — ผูกกับ `user_id` หรือ `contact_number` ที่ตรงกับเบอร์ใน token (ครอบเคสเจ้าหน้าที่ยื่นแทนก่อนที่เบอร์นั้นจะสมัคร)

**200** → `data` คือ paginator, row อยู่ที่ **`data.data`**:

```json
{
  "id": 91,
  "claim_no": "CLM-2026-000091",
  "status": "pending",
  "outcome": null,
  "parcels": { "total": 3, "open": 2, "settled": 1, "rejected": 0, "cancelled": 0 },
  "claim_kind": null,
  "shipment_number": "VTE18058519248",
  "claimed_amount": "570000.00",
  "amount": null,
  "branch_id": null,
  "liable_party_kind": null,
  "contact_number": "52203575",
  "claimant_role": "sender",
  "intake_channel": "customer",
  "info_request": null,
  "claimant_settled_at": null,
  "created_at": "2026-09-10T08:00:00.000000Z"
}
```

`hasMore = current_page < last_page`

⚠️ ของใหม่ที่ต้องระวังบนการ์ดรายการ:
- `claim_kind` เป็น **`null` เมื่อเคลมมีหลายบิล** (เพราะแต่ละบิลคนละประเภทได้) → การ์ดต้องรองรับกรณีไม่มีประเภท
- `shipment_number` = บิลแรกเท่านั้น → ถ้า `parcels.total > 1` ให้แสดงประมาณ "VTE18058519248 + อีก 2 ບິນ"
- `claimed_amount` / `amount` = **ผลรวมทุกบิล**
- `status` มาจาก "บิลที่คืบหน้าน้อยที่สุด" ไม่ใช่ column ตรงๆ (§4.2)
- row ไม่มี `permissions` / `attachments` / `events` โดยตั้งใจ — ต้องเปิดรายละเอียดถึงจะได้

---

### 3.8 `GET /claims/{id}` — รายละเอียดเคลม

**200** → `data` (ตัดเฉพาะที่ฝั่งลูกค้าใช้):

```json
{
  "id": 91,
  "claim_no": "CLM-2026-000091",

  "status": "accepted",
  "conversation_status": "accepted",
  "outcome": "partly_settled",
  "is_closed": false,
  "parcels": { "total": 3, "open": 1, "settled": 1, "rejected": 1, "cancelled": 0 },

  "claimed_amount": "570000.00",
  "amount": "450000.00",
  "info_request": "ຂໍຮູບໃບບິນເພີ່ມ",
  "contact_name": null,
  "contact_number": "52203575",
  "payee": { "name": "MS BEE", "bank": "BCEL", "account_no": "0101234567890" },
  "intake_channel": "customer",
  "claimant_role": "sender",

  "items": [
    {
      "id": 301,
      "claim_id": 91,
      "status": "resolved",
      "shipment": { "id": 123, "shipment_number": "VTE18058519248", "cod_amount": "450000.00" },
      "claim_kind": "damaged",
      "description": "ກ່ອງແຕກ",
      "claimed_amount": "450000.00",
      "amount": "450000.00",
      "rejected_by": null,
      "rejection_reason": null,
      "claimant_settled_at": "2026-09-20T03:00:00.000000Z",
      "resolved_at": "2026-09-20T03:00:00.000000Z",
      "attachments": [
        { "id": 501, "kind": "damage_photo", "name": "abc.jpg", "created_at": "..." }
      ],
      "created_at": "2026-09-10T08:00:00.000000Z"
    }
  ],

  "attachments": [ { "id": 520, "kind": "receipt", "name": "doc.pdf", "created_at": "..." } ],
  "events": [
    { "id": 1001, "action": "create", "from_status": null, "to_status": "pending",
      "actor_type": "user", "actor_name": "BeeBee", "reason": null,
      "claim_item_id": 301, "shipment_number": "VTE18058519248",
      "created_at": "2026-09-10T08:00:00Z" }
  ],

  "documents": [],
  "erp": { },
  "permissions": { "add_attachments": true, "...": false },

  "created_at": "2026-09-10T08:00:00.000000Z",
  "updated_at": "2026-09-20T03:00:00.000000Z"
}
```

**สิ่งที่เว็บลูกค้าควรใช้ / ไม่ควรใช้**

- `items[]` คือ **แหล่งความจริงของเนื้อเคลม** — บิล, ประเภท, คำบรรยาย, ยอดขอ/ยอดอนุมัติ, เหตุผลปฏิเสธ, รูป ล้วนอยู่ในนี้
- ฟิลด์ระดับบนอย่าง `claim_kind` / `description` / `shipment` / `rejection_reason` / `assessed_at` **มีค่าเฉพาะตอนเคลมมีบิลเดียว** (mirror ของ item เดียวนั้น) หลายบิล = `null` → **อย่าใช้เป็นหลัก ให้อ่านจาก `items[]` เสมอ** (ที่เหลือไว้ให้จอเก่าไม่พัง)
- `status` = สถานะภายใน → **ห้ามโชว์ตรงๆ** ต้อง map ผ่าน `config.statuses.mapping` (§4.1)
- `outcome` = คำตอบสุดท้ายแบบฝั่งลูกค้า (`settled` / `partly_settled` / `partly_rejected` / `rejected` / `cancelled`) — `null` แปลว่ายังไม่มีอะไรตัดสิน (§4.2)
- `parcels` = ตัวนับไว้พาดหัวว่า "จ่ายแล้ว 1 จาก 3 ບິນ" โดยไม่ต้องวน `items[]`
- `claimed_amount` (ลูกค้าขอ) กับ `amount` (เราอนุมัติ) เป็นคนละตัว **ไม่ทับกัน** — `amount` เป็น `null` จนกว่าจะประเมิน; ระดับเคลมคือผลรวมของ `items[]`
- ทุกจำนวนเงินเป็น **decimal string** ห้าม `parseFloat` มาเทียบเพื่อตัดสินใจอะไร (บั๊กเดิม: เทียบ float แล้วเคลมที่จ่ายครบกลับปิดไม่ได้) เว็บมีหน้าที่ **format อย่างเดียว**
- `attachments` ระดับเคลม = เอกสารของ "เคส" (เช่นใบรายการบิลที่ส่งตอนหลัง) · รูปของแต่ละกล่องอยู่ที่ `items[].attachments` — ทั้งสองที่ถูกกรองหลักฐานภายใน (`assessment_evidence`) ออกให้แล้ว
- `permissions` เป็น **hint ไม่ใช่สิทธิ์** — โดน 403 ได้อยู่ดีถ้า state เปลี่ยนระหว่างนั้น เจอ 403 ให้ reload อย่าเชื่อค่าที่ถืออยู่
- `events[]` = timeline ดิบ **อย่าพิมพ์ `action` ตรงๆ** และอย่าโชว์ทุกอัน (§4.3) — ของใหม่คือมี `claim_item_id` / `shipment_number` ติดมาด้วย ใช้ผูก event เข้ากับบิลได้
- `documents` / `erp` / `liable_party` / `branch` = เรื่องภายในบริษัทกับสาขา/ERP — **เว็บลูกค้าไม่ต้องวาด**

**403/404** → ไม่ใช่เคลมของคุณ / ไม่มี (แอปรวมสองเคสเป็น "ไม่พบรายการ")

---

### 3.9 `GET /claims/{id}/attachments/{attachmentId}` — โหลดไฟล์หลักฐาน

คืน **ไฟล์ดิบ ไม่ใช่ JSON**:

```http
200 OK
Content-Type: image/jpeg          # detect จริง — receipt อาจเป็น application/pdf
Content-Disposition: inline; filename="abc.jpg"
Cache-Control: private, max-age=300
```

- ไม่มี public URL / signed URL โดยตั้งใจ (หลักฐานคือรูปทรัพย์สินเสียหาย, ใบเสร็จมีชื่อ-ราคา) — URL ที่เปิดได้โดยไม่ต้อง login คือ URL ที่ forward ต่อได้
- ⚠️ **ใส่ `<img src="...">` ตรงๆ ไม่ได้** เพราะต้องมี `Authorization` header → ต้อง fetch เป็น blob แล้วสร้าง object URL
- id ของไฟล์มาได้ทั้งจาก `attachments[]` และ `items[].attachments[]` — path เดียวกันทั้งคู่ (คีย์ที่ claim ไม่ใช่ที่ item)

```js
const res = await fetch(`${API}/claims/${claimId}/attachments/${attId}`, {
  headers: { Authorization: `Bearer ${token}`, Locale: locale }
})
if (!res.ok) return null            // รูปเปิดไม่ได้ = ปล่อยช่องว่างใน gallery อย่าทำทั้งหน้าพัง
const url = URL.createObjectURL(await res.blob())
// ...ใช้เสร็จแล้ว URL.revokeObjectURL(url)
```

- 403 = ไฟล์ internal หรือไม่ใช่เคลมของคุณ · 404 = ไม่มีไฟล์

---

### 3.10 `POST /claims/{id}/attachments` — ส่งเอกสารเพิ่ม

`multipart/form-data`

| field | rule |
|---|---|
| `kind` | ✅ ค่าที่ **ลูกค้า** ส่งได้: `damage_photo` \| `receipt` \| `payee_bank` \| `payment_evidence` \| `contact_evidence` \| `other` |
| `images[]` | ✅ ≥ 1 ไฟล์ |
| `claim_item_id` | — (ของใหม่) int — ผูกไฟล์เข้ากับ **บิลใดบิลหนึ่ง** ในเคลม ไม่ส่ง = แนบไว้ระดับเคส |

- `kind = damage_photo` → รับเฉพาะ `jpg,png,jpeg` · `kind` อื่น → รับ `jpg,png,jpeg,pdf` (ใบเสร็จมักสแกนเป็น PDF)
- `kind = assessment_evidence` เป็นของ staff เท่านั้น ลูกค้าส่ง → **403**
- เคลมหลายบิล: ถ้าเจ้าหน้าที่ขอรูปเพิ่มของกล่องใดกล่องหนึ่ง ให้ส่ง `claim_item_id` ของกล่องนั้น ไม่งั้นรูปจะไปกองรวมที่เคส
- **ผลข้างเคียงที่สำคัญ**: ถ้าเคลมกำลัง `pending` + มี `info_request` การส่งไฟล์โดยลูกค้าจะ **เคลียร์ `info_request` อัตโนมัติ** (กลับจาก "รอคุณ" เป็น "รอเรา") → **refetch เคลมหลังอัปโหลดสำเร็จ**
- compress ก่อนส่งเหมือน §3.6 · 413 = ไฟล์ใหญ่เกิน

---

### 3.11 `POST /claims/{id}/cancel` — ลูกค้าถอนเคลมเอง

```http
POST /claims/91/cancel
Content-Type: application/json

{ "reason": "ແຈ້ງຜິດບິນ" }
```

- `reason` ✅ string — **free text** โดยตั้งใจ แอปให้เลือก 3 ตัวเลือก + "อื่นๆ" พิมพ์เอง: แจ้งผิดบิล · ข้อมูลไม่ถูกต้อง · อื่นๆ → เว็บส่ง **ข้อความ** ไม่ใช่ code
- **หน้าต่างที่ยกเลิกได้**: `status ∈ config.statuses.claimant_cancellable` (`pending`/`accepted`/`contacted`) **และ** ยังไม่มีบิลใดถูกประเมิน/ปิดไปแล้ว
  ให้เช็คจาก config **อย่า hardcode** — ถ้า config ไม่ตอบ (array ว่าง) → **ซ่อนปุ่ม** (เงียบ ≠ อนุญาต)
- ⚠️ เคลมหลายบิล: ถอนได้เฉพาะตอน **ทุกบิลยังไม่ถูกแตะ** — บิลใดบิลหนึ่งถูกประเมิน/ปฏิเสธ/จ่ายแล้ว → **400** ทั้งเคลม (ไม่มีการถอนทีละบิลสำหรับลูกค้า)
- **400** = หน้าต่างปิดพอดี — ไม่ใช่บั๊ก **โชว์ `message` จาก server**
- สำเร็จ → `data` = Claim ที่ทุกบิลเป็น `cancelled` (ตกลงคำฝั่งลูกค้า = `declined`)

---

## §4 กติกาธุรกิจที่เว็บต้อง implement ให้ตรงกับแอป

### 4.1 สถานะภายใน → 6 คำที่ลูกค้าเห็น

ใช้ `config.statuses.mapping` เท่านั้น **ห้ามเขียนตารางนี้ลงในเว็บ** (ตารางข้างล่างไว้ทำความเข้าใจ)

| internal | customer term | ทำไม |
|---|---|---|
| `pending` | `received` *(หรือ `action_required` — ดู 4.4)* | |
| `accepted` `contacted` `assessed` `submitted` `in_approval` `returned_for_fix` | `under_review` | |
| `waiting_budget` | `under_review` | งบประจำปีเราหมด = ปัญหาของเรา ไม่ใช่สถานะพัสดุเขา |
| `approved` | `approved` | อนุมัติแล้วแต่เงินยังไม่ถึงมือ |
| `resolved` | `paid` | |
| `rejected` `cancelled` | `declined` | |

- **ตัวหนังสือ** เอาจาก `config.statuses.customer[].label` (localize มาแล้ว)
- สถานะที่ **ไม่อยู่ใน mapping** (เช่น `awaiting_branch_payment`, `disputed`, `awaiting_reimbursement` — เรื่องภายในระหว่างเรากับสาขา) → `mapping[status]` จะเป็น `undefined` **ให้ render กลางๆ อย่าเดาคำเอง**

### 4.2 เคลมเดียว หลายคำตอบ — `status` / `outcome` / `parcels`

เคลม 3 บิล จ่าย 1 ปฏิเสธ 1 ค้าง 1 ได้พร้อมกัน ป้ายสถานะเดียวจึงไม่พอ:

| ฟิลด์ | คืออะไร | เอาไปทำอะไร |
|---|---|---|
| `status` | สถานะของ **บิลที่คืบหน้าน้อยที่สุด** (ยังไม่ประเมินเลย → ใช้สถานะของ "บทสนทนา" แทน) | ป้ายสถานะหลัก + ใช้จัดแท็บ |
| `outcome` | คำตอบรวมฝั่งลูกค้า: `settled` / `partly_settled` / `partly_rejected` / `rejected` / `cancelled` / `null` | บรรทัดสรุปใต้ป้าย เมื่อ `!= null` |
| `is_closed` | ทุกบิลจบแล้วจริงหรือยัง | ตัดสินว่ายังต้องรออะไรอีกไหม |
| `parcels` | `{total, open, settled, rejected, cancelled}` | "ຈ່າຍແລ້ວ 1/3 ບິນ" |

กติกาแสดงผลที่แนะนำ (ให้ตรงกับแอป):
- `parcels.total <= 1` → หน้าตาเหมือนเดิมทุกอย่าง (เคลมบิลเดียว)
- `parcels.total > 1` → พาดหัวเป็นเลขเคลม + จำนวนบิล แล้วไล่การ์ดต่อบิลจาก `items[]` (สถานะ/ยอด/เหตุผลปฏิเสธ ของใครของมัน)
- `outcome = partly_settled` แปลว่า "จ่ายบางส่วนแล้ว" ไม่ใช่ "จ่ายครบ" — อย่าเอาไปไว้ใต้แท็บ "สำเร็จ" ถ้า `is_closed = false`
- สถานะของ **แต่ละ item** (`items[].status`) แปลงเป็นคำลูกค้าด้วย `mapping` ตัวเดียวกัน

### 4.3 Timeline ที่ลูกค้าเห็น

จาก `claim_timeline_steps.dart` — เรียง `events` ตาม `id` (เก่า→ใหม่), map `action` → สเต็ป, **action ที่ไม่อยู่ในแมพ = ไม่แสดง**

| action | สเต็ป |
|---|---|
| `create` | awaiting |
| `accept` | accepted |
| `contact` · `request_info` · `info_provided` | checking |
| `assess` | evaluating |
| `submit` · `sign_off` · `release` | processing |
| `pay` · `resolve` | compensated |
| `reject` | rejected |
| `add_parcel` · `dispute` · `sync` · `cancel` | ❌ **ไม่แสดง** (แอปไม่มีในแมพ — `dispute` เป็นเรื่องเรากับสาขา, `sync` คือ ERP poller คุยกับตัวเอง) |

- **คำ** ของแต่ละแถวมาจาก `config.actions[].label` ไม่ใช่คำของเว็บ
- `event.reason` = เหตุผลที่เจ้าหน้าที่พิมพ์ → เอาไปเป็น subtitle (โดยเฉพาะกรณี reject ลูกค้าอ่านบรรทัดนี้ละเอียดที่สุด)
- event ติดกันที่ลงสเต็ปเดียวกัน → **ยุบเหลืออันล่าสุด**
- เคลมหลายบิล: event มี `shipment_number` ติดมา — เว็บจะเลือกโชว์ timeline รวม (เหมือนแอป) หรือแยกต่อบิลก็ได้ แต่ **ถ้ารวมแล้วไม่บอกว่าเป็นของบิลไหน จะอ่านไม่รู้เรื่องเมื่อมี 3 บิล** → แนะนำใส่เลขบิลกำกับแถวที่มี `claim_item_id`

### 4.4 `pending` แปลว่า 2 อย่างที่ตรงข้ามกัน

```js
const needsClaimantAction = claim.status === 'pending' && !!claim.info_request
// → term = 'action_required' (แทน 'received')
```
เงื่อนไขนี้ publish มาที่ `config.statuses.action_required_when`
`info_request` คือ **ข้อความว่าเจ้าหน้าที่ขออะไร** → โชว์ให้ลูกค้าอ่านตรงๆ + ปุ่ม "ส่งเอกสารเพิ่ม" (§3.10)

### 4.5 หน้าต่างเวลาเคลม

- ตัดสินต่อบิลด้วย `filing_window` จาก **lookup** (§3.3) ไม่ใช่คำนวณเองจากวันที่บิล
- `kinds.lost.open = false` + `opens_on` → เกรย์ตัวเลือก "สูญหาย" แล้วบอกว่า "เคลมได้ตั้งแต่ <วันที่>"
- `any_open = false` → lookup จะ 400 อยู่แล้ว ไม่ต้องเปิดฟอร์ม
- เป็นกฎของ **ลูกค้า** เท่านั้น (staff ยกเว้น) — เว็บลูกค้าจึงบังคับตามนี้ได้ 100%

### 4.6 error รายบิลของฟอร์มหลายบิล

422 จากบอดี้แบบ `parcels[...]` จะคืนคีย์แบบ dot-path:

```json
{ "errors": {
    "parcels.1.images": ["..."],
    "parcels.0.claimed_amount": ["..."]
} }
```

เว็บต้อง parse index กลับไปหา **การ์ดของบิลนั้น** แล้วโชว์ error ใต้ช่องนั้นจริงๆ — ถ้ายัดรวมเป็น toast อันเดียว ผู้ใช้ที่กรอก 3 บิลจะไม่รู้ว่าต้องแก้ใบไหน (400 ที่เป็นข้อความรวมก็ควรพยายาม match เลขบิลในข้อความ)

### 4.7 บิลที่มีเคลมอยู่แล้ว

```js
const coverage = lookup.claim                    // null = ไม่ต้องพูดอะไร
const label = config.statuses.customer.find(s => s.value === coverage?.state)?.label
if (coverage && label) showNotice(`ບິນນີ້ມີການແຈ້ງແລ້ວ — ${label}`)   // บอก แล้วให้ไปต่อได้
```

- ต้องขึ้น notice **ทั้ง 2 ทางเข้า**: จาก picker และจากปุ่ม "ແຈ້ງບັນຫາ" บนหน้ารายละเอียดบิล (ทางหลังคือฝั่ง **ผู้รับ** ซึ่งเป็นคนที่ไม่ได้ยื่นเคลม — เป็นเหตุผลที่ field นี้ถูกสร้างขึ้นมา)
- ไม่มี label ให้ → เงียบ ดีกว่าโชว์คำดิบ
- **ไม่บล็อกปุ่ม** — ตัวปฏิเสธจริงคือ server

### 4.8 กฎอื่น

- **1 บิล = 1 เคลมที่ยัง live** — เคลมที่ `rejected`/`cancelled` ไม่นับ ยื่นใหม่ได้
- **สิทธิ์ยึดที่เบอร์โทร**: เคลมได้เฉพาะบิลที่ตัวเองเป็นผู้ส่งหรือผู้รับ
- **เงินเป็น string เสมอ** — display: ตัด `.00` ท้ายออก (`"450000.00"` → `"450000"`) แต่เก็บทศนิยมจริงไว้ (`"450000.50"`)
- **`claimed_amount` ที่รับได้**: `^\d+(\.\d{1,2})?$` และ **ต้องไม่เป็น 0** (server ยอม `min:0` แต่เคลม 0 กีบทำอะไรต่อไม่ได้ — client ต้องกันเอง)
- **1 เคลม = 1 บัญชีรับเงิน** ต่อให้มีหลายบิล

---

## §5 ลำดับการเรียกรายหน้าจอ

```
[หน้าเข้าฟีเจอร์ / hub]
  GET /claims/config                     ← ครั้งเดียว cache ทั้ง session

[หน้ารายการเคลม]
  GET /claims?page=1&per_page=20         → map ผ่าน config → แท็บ/ป้ายสถานะ/ตัวนับบิล

[ยื่นเคลมใหม่]
  1. GET /v1/auth/users/me/shipments/orders?status=all_status&type=send&...     ┐ ยิงคู่กัน
     GET /v1/auth/users/me/shipments/orders?status=all_status&type=receive&...  ┘ แล้ว merge
     (ข้ามได้ถ้าผู้ใช้พิมพ์เลขบิลเอง หรือเข้ามาจากหน้ารายละเอียดบิล)
  2. GET /claims/shipments/{shipment_number}   ← ด่านสิทธิ์ + shipment_id + claim + filing_window
     ├─ claim != null → ขึ้น notice "บิลนี้แจ้งแล้ว" (ไม่บล็อก)
     └─ kinds.*.open  → เกรย์ประเภทที่ยังเคลมไม่ได้
  3. กรอกฟอร์มของบิลนั้น
  4. GET /claims/payout-accounts               (ถามครั้งเดียวทั้งเคลม)
     └─ ถ้าไม่มี → POST /claims/payout-accounts
  5. หน้าตรวจสอบ → "เพิ่มบิลอีกใบ" → วนกลับข้อ 1–3 (เก็บ draft ไว้ใน state)
  6. compress รูปทุกใบ (≤ config.intake.max_file_bytes × 0.9)
  7. POST /claims (multipart: parcels[i][...] หรือบอดี้แบนถ้าบิลเดียว) → 200/201 → data.id

[หน้ารายละเอียด]
  GET /claims/{id}
  GET /claims/{id}/attachments/{attId}    (ต่อ 1 ไฟล์, fetch → blob)
  ├─ ถ้า needsClaimantAction → POST /claims/{id}/attachments (+claim_item_id ถ้าเจาะจงบิล) → refetch
  └─ ถ้า config.claimant_cancellable.includes(status) → POST /claims/{id}/cancel
```

**ข้อ 2 สำคัญ**: อย่าให้ผู้ใช้กรอกฟอร์มจนจบแล้วค่อยบอกว่าบิลไม่ใช่ของเขา / เลยกำหนด — และอย่า lookup ซ้ำตอน submit เพราะจะกลายเป็นยื่นเคลมด้วยคำตอบคนละใบกับที่ผู้ใช้เห็น
**ข้อ 5 สำคัญ**: draft ของแต่ละบิลต้องเก็บ `shipment_id` ที่ได้จาก lookup **ของบิลนั้น** ไว้คู่กับฟอร์ม ไม่ใช่ไปหยิบใหม่ตอนส่ง

---

## §6 Endpoint ที่ **ห้าม** เรียกจากเว็บลูกค้า

อยู่ใน `routes/V1/claim-api.php` group เดียวกัน แต่ผ่าน `assertCanFile()` / `assertCanAssess()` → ลูกค้าเรียกได้แค่ **403**

`GET /claims/branches` · `GET /claims/sorting-centres` · `GET /claims/reports/*` · `POST /claims/parcels/preview` ·
`PATCH /claims/{id}` · `POST /claims/{id}/{accept,contact,request-info,assess,reject,resolve}` ·
`POST /claims/{id}/items/{item}/{assess,reject,resolve}` ·
`GET|POST /claims/{id}/erp/*` · `GET /claims/{id}/branches` · `GET /claims/{id}/payout-accounts`
(ของลูกค้าคือ `/claims/payout-accounts` **ไม่มี `{id}`**)

ส่วน `POST /claims/{id}/items` **ไม่ได้ห้าม** — เจ้าของเคลมเรียกได้เอง (ดู §2 ข้อ 13) แค่แอปยังไม่ใช้

---

## §7 Checklist ก่อนขึ้นเว็บ

- [ ] ส่ง header `Locale` (ไม่ใช่ `Accept-Language`) และค่าอยู่ใน `en|lo|zh`
- [ ] ถือ **201 = สำเร็จ** ทุก POST
- [ ] อ่าน list จาก `data.data` ไม่ใช่ `data`
- [ ] picker ยิง **ทั้ง `type=send` และ `type=receive`** แล้ว dedupe ด้วย `shipment_number`
- [ ] ทุกบิลผ่าน `GET /claims/shipments/{no}` ก่อนเปิดฟอร์ม และใช้ `data.id` เป็น `shipment_id`
- [ ] ขึ้น notice เมื่อ `lookup.claim != null` ทั้งทางเข้าจาก picker และจากหน้ารายละเอียดบิล (ไม่บล็อก)
- [ ] เกรย์ประเภทเคลมตาม `lookup.filing_window.kinds[*].open`
- [ ] ฟอร์มหลายบิล: ส่ง `parcels[i][...]` และ **ไม่ส่ง** ฟิลด์ระดับบนสุดพร้อมกัน
- [ ] error 422 แบบ `parcels.N.field` map กลับไปที่การ์ดของบิลนั้น
- [ ] หน้ารายละเอียดอ่านเนื้อจาก `items[]` ไม่ใช่ฟิลด์ mirror ระดับบน
- [ ] ป้ายสถานะใช้ `status` + `outcome` + `parcels` ร่วมกัน (อย่าใช้ป้ายเดียวกับเคลมหลายบิล)
- [ ] ไม่ hardcode: claim_kind, สถานะ, label, `claimant_cancellable`, `max_file_bytes`, จำนวนวัน → ดึงจาก `/claims/config` / lookup
- [ ] เงินทุกตัวเป็น string ไม่มี `parseFloat` ในตรรกะตัดสินใจ
- [ ] compress รูปก่อน POST ทุกครั้ง + จัดการ 413 (HTML ไม่ใช่ JSON) + บอกว่ารูปของบิลไหนใหญ่เกิน
- [ ] `message` อาจเป็น array → join ก่อนแสดง
- [ ] รูป attachment โหลดผ่าน fetch+blob (มี Bearer) ไม่ใช่ `<img src>`
- [ ] 401 → เด้ง login; 403 บนเคลม → reload อย่าเชื่อ `permissions` ที่ถือไว้
- [ ] อัปโหลดเอกสารตอบ `info_request` เสร็จแล้ว **refetch เคลม**
- [ ] ล้าง cache `/claims/config` เมื่อผู้ใช้เปลี่ยนภาษา

---

## §8 Dev environment / test user

ดูรายละเอียดเต็มที่ [CLAIM-FLOW-TEST-GUIDE-CREDENTIALS.md](CLAIM-FLOW-TEST-GUIDE-CREDENTIALS.md) (workspace root — dev เท่านั้น ห้าม commit ขึ้น repo)

| ระบบ | URL |
|---|---|
| backend (local) | `http://halogistics.test` → API prefix `/api` |

ทดสอบยิงจริงผ่านแล้ว: `POST /api/sign-in` → ได้ token, `GET /api/claims/shipments/VTE18058519248` → 200, `GET /api/claims` → 200
