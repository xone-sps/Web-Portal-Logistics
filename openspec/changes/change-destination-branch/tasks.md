## 1. Confirm mobile reference & API contract

- [ ] 1.1 Re-review the mobile flow in `docs/change destination/ລູກຄ້າຂໍປ່ຽນປາຍທາງ.pdf` (all 8 screens)
- [ ] 1.2 Obtain and review the API markdown spec from the requester
- [ ] 1.3 Confirm the endpoint + payload for submitting the change-destination request
- [ ] 1.4 Confirm the shipment status field(s) for "under review" and "approved/complete"
- [ ] 1.5 Confirm eligibility rules and whether the request also changes receiver contact (or branch only)

## 2. Store & API wiring

- [ ] 2.1 Reuse `fetchOriginBranch()` (or existing branch source) to populate the searchable branch list
- [ ] 2.2 Add a store action to submit the change-destination request via the confirmed endpoint (loading + error handling)
- [ ] 2.4 Expose the request status (under review / approved) from the shipment data for the UI

## 3. Change-destination wizard component

- [ ] 3.1 Create `src/components/modals/ChangeDestinationBranchModal.vue` with internal step state (form → branch picker → review → success), following existing modal conventions
- [ ] 3.2 Step 1 (edit form): read-only shipment number, receiver contact fields, destination selector, COD amount, and the one-time-change/COD warning banner
- [ ] 3.3 Branch picker: searchable list of branches (name + branch code) to choose the new destination
- [ ] 3.4 Validation: require a new branch and reject selecting the same branch as current
- [ ] 3.5 Step 2 (review & confirm): summarize new destination/receiver, "Confirm & submit request" + back; disable confirm while submitting
- [ ] 3.6 On confirm success, show the "under review" success step (new destination/receiver summary) with a close action
- [ ] 3.7 Emit success/close events; show success/error notifications

## 4. Entry point & status display

- [ ] 4.1 Add the eligibility-gated "Edit destination" (ແກ້ໄຂປາຍທາງ) action to `TrackingView.vue`, opened from `InboundArrived.vue`
- [ ] 4.2 Hide the action and show the "under review" indicator when a change request is already pending
- [ ] 4.3 Render "under review" and "approved/complete" states on the shipment detail
- [ ] 4.4 On success, refresh the shipment/list so the pending status appears immediately

## 5. i18n

- [ ] 5.1 Add translation keys (action, wizard steps, warning banner, validation, statuses, notifications) to `src/locales/en.ts`
- [ ] 5.2 Add the same keys to `src/locales/lo.ts` (match the mobile wording)
- [ ] 5.3 Add the same keys to `src/locales/zh.ts`

## 6. Verification

- [ ] 6.1 Verify "Edit destination" appears only for eligible parcels and is hidden when a request is pending
- [ ] 6.2 Verify branch search works and validation blocks empty/same-branch selection
- [ ] 6.3 Verify the review step shows correct new details and confirm is disabled while submitting
- [ ] 6.4 Verify a successful submit shows the "under review" success screen, closes the wizard, and refreshes the list
- [ ] 6.5 Verify a failed submit shows an error and leaves the parcel unchanged
- [ ] 6.6 Verify "under review" → "approved/complete" states render correctly on the shipment detail
- [ ] 6.7 Verify labels/messages render correctly in lo, en, and zh
- [ ] 6.8 Run `pnpm type-check` and confirm no type errors introduced
