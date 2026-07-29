## Why

When a customer's parcel is already in the network / has arrived at its destination branch but the recipient needs it delivered to a different branch, the customer currently has no way to redirect it from the web portal — they must contact staff. This self-service flow already exists in the mobile app (see `docs/change destination/ລູກຄ້າຂໍປ່ຽນປາຍທາງ.pdf`); the web portal needs the same capability: the customer submits a request to change the destination branch, and the request goes through a review/approval status before taking effect.

## What Changes

- Add an **"Edit destination" (ແກ້ໄຂປາຍທາງ)** action to the shipment detail view (the `TrackingView` drawer used from the inbound "Arrived at destination" list), shown only for eligible parcels.
- Add a **multi-step change-destination wizard**:
  1. **Edit form** — read-only shipment number, receiver contact fields, a **destination branch** selector, and the COD amount, with a warning banner explaining the one-time change fee / COD rule.
  2. **Branch picker** — a searchable list of branches (name + branch code) to choose the new destination.
  3. **Review & confirm** — a confirmation step showing the new destination/receiver details, with **"Confirm & submit request" (ຢືນຢັນ ແລະ ສົ່ງຄຳຂໍ)** that submits the request.
  4. **Success** — a confirmation screen showing the submitted request is under review, with the new destination/receiver summary.
- After submission, reflect the **request status** on the shipment detail: **"under review" (ກຳລັງກວດສອບ)** → once approved, the destination shows the new branch (**"change complete" / ປ່ຽນສຳເລັດ**) and the parcel continues under the new destination.
- Add i18n strings (lo / en / zh) for the wizard, warnings, statuses, and result messages.

## Capabilities

### New Capabilities
- `change-destination-branch`: Allow a customer to submit a request to change a parcel's destination branch from the web portal, via a multi-step wizard, and see the request's review/approval status.

### Modified Capabilities
<!-- None: no existing spec requirements change. -->

## Impact

- **Files affected (expected)**:
  - `src/components/modals/TrackingView.vue` — add the "Edit destination" entry point (eligibility-gated).
  - `src/pages/parcel/inboundParcel/InboundArrived.vue` — pass eligibility / open the wizard from the arrived list.
  - `src/components/modals/` — new wizard component(s) (e.g. `ChangeDestinationBranchModal.vue`) covering edit → branch picker → review/confirm → success.
  - `src/stores/parcel/manageOrderStore.ts` (or a dedicated store) — action to submit the change request; reuse `fetchOriginBranch()` for the branch list.
  - `src/api/` — endpoint the mobile app uses to submit the change-destination request (API spec to be provided).
  - `src/locales/lo.ts`, `src/locales/en.ts`, `src/locales/zh.ts` — new translation keys.
- **API**: Requires the backend endpoint the mobile app uses to submit the change-destination request with the new branch/receiver, plus the request-status field surfaced on the shipment. API markdown spec to be provided by the requester.
- **No payment or printing**: The flow ends by submitting the request and showing an "under review" confirmation — no fee collection and no bill printing.
- **Dependencies**: Existing Ant Design Vue components and branch-list source; no new packages.
- **UX**: New self-service flow reduces staff involvement for redirecting parcels.
