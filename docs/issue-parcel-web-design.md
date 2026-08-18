# ແຈ້ງບັນຫາ (Claim) — Web Implementation

พอร์ต UI จากแอปมือถือ (Figma 8 หน้าจอ) มาเป็นเว็บ Hal Portal ต่อกับ API จริงตาม
`CLAIM-CUSTOMER-WEB-API.md`

Stack: Vue 3 + TypeScript + Ant Design Vue 4 + Tailwind v4 + Pinia + vue-i18n

> **หมายเหตุสำคัญ:** เอกสารฉบับแรกเขียนตาม endpoint `/injured-parcel` ที่เดาจากหน้าเก่า
> ในโปรเจกต์ — **ผิด** API จริงคือสาย `/claims/*` เอกสารนี้แก้ให้ตรงแล้วทั้งฉบับ

---

## 1. หน้าเดิมไม่ถูกแตะ

หน้า `/report/parcel` (`src/pages/reportParcel/ReportParcel.vue`) และเมนู `ແຈ້ງເຄື່ອງເສຍຫາຍ`
เดิม **ยังอยู่ครบ ไม่ถูกแก้แม้แต่บรรทัดเดียว** ของใหม่เป็นเมนู/route แยกออกมาต่างหาก

| ที่แตะ | ลักษณะ |
|---|---|
| `src/router/routes/user.ts` | เพิ่ม block `/issue` ท้ายไฟล์ |
| `src/components/sidebar.vue` | เพิ่ม `a-sub-menu` ใหม่ + `openKeys` |
| `src/locales/{lo,en,zh}.ts` | เพิ่ม namespace `issue.*` (`report.*` เดิมไม่แตะ) |
| `src/api/modules/index.ts` | export module ใหม่ |

---

## 2. โครงสร้างที่สร้าง

```
src/pages/issueParcel/
  IssueIndex.vue                    # ลิสต์ + 4 tabs + load more
  IssueCreate.vue                   # wizard 3 ขั้น + หน้าสำเร็จ
  IssueDetail.vue                   # timeline + info_request + attachments
  CompensationAccount.vue           # บัญชีรับเงิน (payout accounts)
  components/
    parcelDisplay.ts                # mapper ของ 3 shape ที่อธิบายบิลเดียวกัน
    ClaimStatusTag.vue              # สถานะ (map ผ่าน config เท่านั้น)
    ClaimTimeline.vue               # events → 7 สเต็ป
    ClaimAttachmentImage.vue        # fetch blob + object URL
    ClaimImageUploader.vue          # เลือกรูป (ไม่เช็คขนาด — บีบอัดตอน submit)
    ParcelPickerTable.vue           # เลือกบิล (page-based)
    ParcelSummaryCard.vue
    PayoutAccountForm.vue           # เพิ่มบัญชี ใช้ทั้ง wizard และหน้าบัญชี
    CancelClaimModal.vue
src/stores/claim/
  claimConfigStore.ts               # cache /claims/config + ตัว map สถานะ
  claimStore.ts                     # list / detail / create / cancel / attachments
  payoutAccountStore.ts
src/api/modules/claim.api.ts        # ครบทุก endpoint ฝั่งลูกค้า
src/types/claim.ts
src/constants/claim.ts              # เฉพาะกติกาที่เป็นของ client จริงๆ
src/utils/claim.ts                  # messageOf / format เงิน / validate จำนวนเงิน
src/utils/imageCompress.ts          # fitUnderCeiling
```

### Routes

| Route | ชื่อ | หน้า |
|---|---|---|
| `/issue/list` | `issue-list` | ลิสต์ + tabs |
| `/issue/create` | `issue-create` | wizard |
| `/issue/detail/:id` | `issue-detail` | รายละเอียด |
| `/issue/account` | `issue-account` | บัญชีรับเงิน |

---

## 3. Endpoint ที่ต่อแล้ว

| # | Method | Path | ใช้ที่ |
|---|---|---|---|
| 1 | GET | `/claims/config` | ทุกหน้า (โหลดก่อนวาด) |
| 2 | GET | `/v1/auth/users/me/shipments/orders` | `ParcelPickerTable` |
| 3 | GET | `/claims/shipments/{no}` | ด่านสิทธิ์ ตอนกด "ຕໍ່ໄປ" ขั้น 1 |
| 4 | GET | `/claims/payout-accounts` | wizard ขั้น 2 + หน้าบัญชี |
| 5 | POST | `/claims/payout-accounts` | `PayoutAccountForm` |
| 6 | POST | `/claims` | submit |
| 7 | GET | `/claims` | ลิสต์ |
| 8 | GET | `/claims/{id}` | รายละเอียด |
| 9 | GET | `/claims/{id}/attachments/{attId}` | `ClaimAttachmentImage` |
| 10 | POST | `/claims/{id}/attachments` | ปุ่ม "ສົ່ງເອກະສານເພີ່ມ" |
| 11 | POST | `/claims/{id}/cancel` | `CancelClaimModal` |

`/sign-in` ไม่ต้องทำ — เว็บมีระบบ login อยู่แล้ว

---

## 4. กับดักในสัญญาที่จัดการแล้ว

| กับดัก | ทำอะไร |
|---|---|
| header ชื่อ `Locale` ไม่ใช่ `Accept-Language` ค่าต้องเป็น `en\|lo\|zh` | `auth.interceptor.ts` + `toBackendLocale()` ทำอยู่แล้ว **ไม่ต้องแก้** |
| POST คืน **201** ได้ | axios ถือ 2xx เป็นสำเร็จอยู่แล้ว |
| list rows อยู่ที่ `data.data` | `paginatorOf()` หา array ให้ทั้ง 2 ระดับ — endpoint `shipments/orders` ในโปรเจกต์นี้วาง paginator ไว้ชั้นบน ไม่ตรงกับที่เอกสารเขียน |
| `message` เป็น array ตอน 422 | `messageOf()` join ให้ก่อนโชว์ |
| 413 เป็น **HTML ไม่ใช่ JSON** | `errorMessageOf()` ดัก 413 แล้วใช้ข้อความของเว็บเอง |
| **axios แปลง FormData เป็น JSON** | instance ในโปรเจกต์ตั้ง default `Content-Type: application/json` ทำให้ `transformRequest` วิ่งเข้า `JSON.stringify(formDataToJSON(data))` → ไฟล์กลายเป็น `{}` server ตอบ *"must be an image"* ทั้งที่ field มาถึง → ทุก call ที่เป็น multipart **ต้องส่ง `headers: MULTIPART`** (browser ยังใส่ boundary เองอยู่ เพราะ `resolveConfig` ถอด header ทิ้งให้) |
| ต้องบีบอัดรูปก่อนส่ง | `fitUnderCeiling()` — quality `[85,70,55,40]`, headroom 0.9, long edge 1600, **หยุดสเต็ปแรกที่พอดี** |
| รูปใดรูปหนึ่งบีบไม่ลง | `fitAllUnderCeiling()` คืน `null` → **ยกเลิกทั้งชุด** ไม่ส่งบางส่วน |
| ไม่รู้ `max_file_bytes` | **บล็อกการอัปโหลด** ไม่เดาสูง (เดาสูง = ตาย 413 แบบ parse ไม่ได้) |
| รูป attachment ใส่ `<img src>` ไม่ได้ | fetch เป็น blob + object URL + revoke ตอน unmount |
| เงินเป็น decimal string | ไม่มี `parseFloat` ในตรรกะ — `formatClaimAmount()` แค่ตัด `.00` กับใส่ comma |
| อัปโหลดตอบ `info_request` แล้ว backend เคลียร์ให้ | `addAttachments()` refetch เคลมทุกครั้ง |
| `claimant_cancellable` ว่าง = **ซ่อนปุ่ม** | `config.canCancel()` คืน false เมื่อ list ว่าง — เงียบ ≠ อนุญาต |

---

## 5. กติกาธุรกิจที่ implement ตามแอป

### 5.1 สถานะ 15 ภายใน → 6 ที่ลูกค้าเห็น

**ไม่มีตาราง mapping ในโค้ดเว็บ** — `claimConfigStore.customerTerm()` อ่านจาก
`config.statuses.mapping` อย่างเดียว ค่าที่ map ไม่ได้ → render กลางๆ ไม่เดา

`pending` แปลได้ 2 อย่าง: ถ้ามี `info_request` → `action_required` เงื่อนไขนี้อ่านจาก
`config.statuses.action_required_when` ไม่ hardcode

### 5.2 Timeline

`ClaimTimeline.vue` เรียง `events` ตาม `id` → map `action` → 7 สเต็ป
- action ที่ไม่อยู่ในแมพ **ไม่แสดง** (`dispute` เรื่องภายในกับสาขา · `sync` คือ ERP poller · `cancel` ไม่มีในแมพของแอป)
- event ติดกันที่ลงสเต็ปเดียวกัน → **ยุบเหลืออันล่าสุด**
- คำของแต่ละแถวมาจาก `config.actions[].label`
- `event.reason` เป็น subtitle (แถวที่ลูกค้าอ่านละเอียดที่สุดคือตอนถูกปฏิเสธ)

ตาราง action → step อยู่ใน `src/constants/claim.ts` — นี่คือ **presentation** ที่ API ไม่ได้
publish จึงอยู่ฝั่ง client ได้ (พอร์ตจาก `claim_timeline_steps.dart`)

### 5.3 แท็บ

| แท็บ | terms |
|---|---|
| ກຳລັງດຳເນີນການແກ້ໄຂ | `received` `action_required` `under_review` **`approved`** |
| ຍົກເລີກ / ປະຕິເສດ | `declined` |
| ສຳເລັດ | `paid` |
| ທັງໝົດ | ทุกอย่างที่โหลดมา |

`approved` อยู่ฝั่ง "กำลังดำเนินการ" ไม่ใช่ "สำเร็จ" — อนุมัติแล้วแต่เงินยังไม่ถึงมือ

**เรื่อง pagination:** API แบ่งหน้าด้วย page number และกรองด้วย **internal status** แต่แท็บจัด
กลุ่มด้วย **customer term** (1 แท็บครอบหลาย internal status) — ยังไม่รู้ว่า endpoint รับ
status หลายค่าไหม จึงใช้วิธี **โหลดทีละหน้าแล้วสะสม + กรองฝั่ง client** พร้อมแสดง
"ໂຫລດແລ້ວ N ຈາກ T ລາຍການ" + ปุ่ม "ໂຫລດເພີ່ມ" — ตรงไปตรงมากว่าการโชว์หน้าละ 20 แถว
ที่ render จริง 3 แถวโดยไม่บอกอะไร

> ถ้า backend ยืนยันว่า `GET /claims?status=a,b,c` ใช้ได้ → เปลี่ยนเป็น server-side filter
> ได้ทันที แก้แค่ `claimStore.loadNextPage()`

---

## 6. Mobile → Desktop

| มือถือ | เว็บ | เหตุผล |
|---|---|---|
| หน้าเมนู (จอแรก) | **ตัดทิ้ง** → sidebar submenu | เว็บมี sidebar อยู่แล้ว |
| เลือกพัสดุ (card list) | `a-table` + คอลัมน์ radio + ค้นหา + a-pagination | จอกว้างอ่านตารางง่ายกว่า |
| — | **เพิ่มช่องพิมพ์เลขบิลเอง** | สัญญาบอกว่าพิมพ์เลขบิลเองก็ยื่นได้ |
| ฟอร์ม | 2 คอลัมน์ — ซ้ายฟอร์ม ขวาการ์ดบิล sticky | ไม่ต้อง scroll หาว่าเลือกบิลไหน |
| ยืนยัน (จอแยก) | panel ในหน้าเดียวกัน | ลด navigation |
| timeline พับ `ເບິ່ງເພີ່ມເຕີມ` | **กางเต็ม** | จอกว้างพอ |
| ยกเลิก (จอเต็ม) | `a-modal` | เป็น action สั้น |
| บัญชีรับเงิน 4 จอ | หน้าเดียว ซ้ายฟอร์ม ขวารายการบัญชี | ยุบ 4 จอเหลือ 1 |

### สิ่งที่ดีไซน์ไม่มีแต่ API บังคับ — ต้องเพิ่มในฟอร์ม

| field | ทำไม |
|---|---|
| `claimed_amount` | บังคับใน `POST /claims` แต่ mockup ไม่มีช่องนี้ |
| `payee_name` / `payee_bank` / `payee_account_no` | บังคับสำหรับลูกค้า → ต้องเลือกบัญชีรับเงิน **ตอนยื่นเคลม** ไม่ใช่แยกไปหน้าอื่นอย่างเดียว |
| `contact_number` | บังคับ — default จากโปรไฟล์ แก้ได้ (login พอร์ทัลอาจใช้ร่วมกัน) |
| `contact_name` | ไม่บังคับ ใส่ไว้ให้ |

### สิ่งที่ดีไซน์มีแต่สัญญาบอกว่าไม่ต้องโชว์

`ຜູ້ຮັບຜິດຊອບ` (responsible party) ตัดออก — `dispute` / `branch` / `sign_off` /
`reimbursement` / `payments` / `erp` เป็นเรื่องภายในระหว่างบริษัทกับสาขา เอกสารสั่งไว้ว่า
เว็บลูกค้าไม่ต้องวาด สิ่งที่โชว์แทนคือ `claimed_amount` (ที่ขอ) กับ `amount` (ที่อนุมัติ)
ซึ่งเป็นคนละตัวและไม่ทับกัน

---

## 7. ที่ยังไม่ได้ทำ / ต้องยืนยันกับ backend

1. **`GET /claims?status=` รับหลายค่าไหม** — ถ้ารับ เปลี่ยนแท็บเป็น server-side filter ได้ (ดู §5.3)
2. **`GET /claims` รองรับ `search` ที่เว็บส่ง** — สัญญาบอกว่าค้นด้วย `claim_no` หรือเลขบิล *แบบตรงตัว* เว็บส่งไปตามนั้น ยังไม่ได้ทดสอบกับ server จริง
3. **ยังไม่มี filter ช่วงวันที่ในหน้าลิสต์** — API มี `from`/`to` แล้ว (`claimApi.list` รองรับ) แต่ยังไม่ต่อ UI
4. **`ຕິດຕໍ່ພະນັກງານ`** เว็บชี้ไปหน้าค้นหาสาขา (ไม่มี dialer บนเว็บ) — ถ้าอยากได้เบอร์ call center ตายตัวบอกได้
5. **ยังไม่ได้ยิงกับ server จริง** — build/type-check ผ่านแล้ว แต่ยังไม่ได้ทดสอบ end-to-end

## 8. Checklist ตาม §7 ของสัญญา

- [x] header `Locale` อยู่ใน `en|lo|zh` (interceptor เดิมทำอยู่)
- [x] ถือ 201 = สำเร็จ
- [x] อ่าน list จาก `data.data`
- [x] ไม่ hardcode claim_kind / สถานะ / label / `claimant_cancellable` / `max_file_bytes`
- [x] เงินเป็น string ไม่มี `parseFloat` ในตรรกะ
- [x] compress รูปก่อน POST + จัดการ 413
- [x] `message` array → join
- [x] attachment โหลดผ่าน fetch+blob
- [x] 401 → interceptor เดิมจัดการ · 403 บนเคลม → โชว์ message + reload
- [x] อัปโหลดตอบ `info_request` แล้ว refetch
- [x] cache `/claims/config` แยกตาม locale (เปลี่ยนภาษาแล้วโหลดใหม่)
