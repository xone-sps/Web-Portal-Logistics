## Context

The web portal (Vue 3 + Ant Design Vue + Pinia) lists inbound parcels by status. Parcels that have arrived at their destination branch appear in `src/pages/parcel/inboundParcel/InboundArrived.vue`, which fetches from `useInboundParcelStore` and opens a `TrackingView` drawer (`src/components/modals/TrackingView.vue`) per row. That drawer is the web equivalent of the mobile "shipment detail" screen.

The mobile flow (`docs/change destination/ລູກຄ້າຂໍປ່ຽນປາຍທາງ.pdf`, title *ລູກຄ້າຂໍປ່ຽນປາຍທາງ*) is a multi-step wizard, not a single dropdown:
1. Shipment detail → **ແກ້ໄຂປາຍທາງ** ("Edit destination") button.
2. Edit form — warning banner (one-time change fee / becomes COD / cannot re-edit), read-only shipment number, receiver contact fields, a **destination** selector, COD amount.
3. Searchable branch list (name + branch code, e.g. `HL01-01-0001`) to pick the new destination.
4. Review step — shows new destination/receiver info; **ຄືນມາ** (back) / **ຢືນຢັນ ແລະ ສົ່ງຄຳຂໍ** (confirm & submit request).
5. Success screen (**ຄຳຮ້ອງປ່ຽນປາຍທາງສຳເລັດ**) → **ປິດລົງ** (close).
6. Shipment detail shows **ກຳລັງກວດສອບ** ("under review").
7. After approval, destination updates (**ປ່ຽນສຳເລັດ**) and the parcel continues under the new destination.

Reusable building blocks already exist: `useManageOrderStore.fetchOriginBranch()` loads `v1/listing/branches` as `{ label, value }`; notifications and modal conventions (`AddParcelModal`, `EditParcelModal`, `PreorderBillModal`) are established. There is no payment step and no bill printing — the wizard ends by submitting the request and showing an "under review" confirmation. The mobile PDF is the source of truth for wording, field order, and validation; the exact API contract will be provided by the requester as a markdown spec.

## Goals / Non-Goals

**Goals:**
- Port the mobile change-destination wizard to the web: edit form → branch picker → review & confirm → submit → success.
- Enter from the `TrackingView` shipment-detail drawer, gated by eligibility.
- Reflect the request's review status (under review → approved) on the shipment detail.
- Reuse the existing branch list and notification/modal patterns.
- Provide lo/en/zh translations.

**Non-Goals:**
- Backend/API implementation and the approval workflow itself — the web consumes existing endpoints and displays the resulting status.
- Any payment/fee collection or bill printing — the flow ends by submitting the request and showing an "under review" confirmation.
- Freight recalculation UI beyond what the mobile flow shows.

## Decisions

- **Entry point: the `TrackingView` drawer, opened from `InboundArrived.vue`.**
  Rationale: it is the web analogue of the mobile shipment-detail screen and already the per-parcel surface for arrived parcels. Add an eligibility-gated "Edit destination" button there. Alternative (`ParcelDetail.vue` page) is not the arrived-list surface customers use here.

- **A dedicated wizard component `ChangeDestinationBranchModal.vue` (multi-step) under `src/components/modals/`.**
  Rationale: the flow has distinct steps (form → branch picker → review → success) and its own state; keeping it in one wizard component (with internal step state) mirrors the mobile flow and keeps `TrackingView` thin. Follows existing modal conventions. The searchable branch list can be an inner step/panel using `a-select` (searchable) or a list, populated from the store.

- **A store action layer for the submit, reusing `useManageOrderStore` (or a dedicated store).**
  Rationale: consistent with `createOrder`/`updateOrder`; centralizes loading/error handling. Reuse `fetchOriginBranch()` for branches. Wrap the request in a single well-named action so only it changes once the API contract is provided.

- **Success step shows an "under review" confirmation** with the new destination/receiver summary (matching the mobile success screen). No printing.

- **Validation before advancing:** require a new branch, reject selecting the same branch as current, and surface the one-time-change / COD warning up front (matching the mobile banner). Disable "Confirm & submit request" while submitting to prevent duplicate requests.

- **Request status display driven by backend fields.**
  The "under review" and "approved/complete" states come from the shipment data; the web reads and renders them on the drawer. If a pending request exists, suppress the "Edit destination" action and show the pending indicator instead.

- **i18n keys** added to `lo.ts`, `en.ts`, `zh.ts`, reusing the namespacing style already used by the parcel/COD pages.

## Risks / Trade-offs

- **API contract not yet provided** → Isolate the request in one store action; treat endpoint, payload, and status field names as open questions resolved once the API markdown spec arrives.
- **Duplicate-request risk** → Disable the confirm button during submission and only advance to the success step on confirmed success.
- **Eligibility rules may be more nuanced than "arrived"** (pending request, time window) → Fail safe: hide/disable the action when uncertain; confirm exact rules from the mobile flow.
- **Scope: the form also exposes receiver fields** → Confirm whether the request changes receiver contact in addition to the branch, or only the branch; keep the form to what the mobile screen shows.
- **List/detail refresh after success** → Re-fetch the shipment/list so the "under review" status appears immediately.

## Open Questions

- What is the exact backend endpoint and payload for submitting the change-destination request? What status field(s) represent "under review" vs "approved"? (API markdown spec to be provided.)
- Does the request change only the destination branch, or also the receiver contact details shown on the form?
- What are the precise eligibility rules (which shipment states allow a change; is one pending request the limit)?
