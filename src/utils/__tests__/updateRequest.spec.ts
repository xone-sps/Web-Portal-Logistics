import { describe, it, expect } from "vitest";
import {
  resolveUpdateRequestUi,
  readApiRefusal,
  isStaleBranchReason,
  isRetryableReason,
  pinStepFor,
  isValidPin,
  isPinInvalidReason,
  isPinRequiredReason,
  type Eligibility,
  type UpdateRequest,
} from "../updateRequest";

const request = (status: UpdateRequest["status"]): UpdateRequest =>
  ({ id: 1, shipment_id: 2, status } as UpdateRequest);

const eligible = (can: boolean, reason: string | null = null): Eligibility => ({
  can_update: can,
  reason,
  message: reason ? "msg" : null,
  ...(can ? { current: {} as any } : {}),
});

describe("resolveUpdateRequestUi", () => {
  it("shows the button when eligible and nothing was requested", () => {
    expect(
      resolveUpdateRequestUi({
        eligibility: eligible(true),
        request: null,
        isCompanyAccount: false,
      })
    ).toBe("canEdit");
  });

  it("blocks with no button when the server refuses", () => {
    expect(
      resolveUpdateRequestUi({
        eligibility: eligible(false, "not_arrived"),
        request: null,
        isCompanyAccount: false,
      })
    ).toBe("blocked");
  });

  it("renders the pending banner, not the button", () => {
    expect(
      resolveUpdateRequestUi({
        eligibility: eligible(false, "already_requested"),
        request: request("pending"),
        isCompanyAccount: false,
      })
    ).toBe("pending");
  });

  it("distinguishes approved from pending — both answer already_requested", () => {
    expect(
      resolveUpdateRequestUi({
        eligibility: eligible(false, "already_requested"),
        request: request("approved"),
        isCompanyAccount: false,
      })
    ).toBe("approved");
  });

  it("renders a rejected request like never-requested", () => {
    expect(
      resolveUpdateRequestUi({
        eligibility: eligible(true),
        request: request("rejected"),
        isCompanyAccount: false,
      })
    ).toBe("canEdit");
  });

  it("renders a cancelled request like never-requested — eligibility decides", () => {
    expect(
      resolveUpdateRequestUi({
        eligibility: eligible(true),
        request: request("cancelled"),
        isCompanyAccount: false,
      })
    ).toBe("canEdit");
    expect(
      resolveUpdateRequestUi({
        eligibility: eligible(false),
        request: request("cancelled"),
        isCompanyAccount: false,
      })
    ).toBe("blocked");
  });

  it("degrades to hidden when the eligibility call 404s or fails", () => {
    expect(
      resolveUpdateRequestUi({
        eligibility: null,
        request: null,
        isCompanyAccount: false,
      })
    ).toBe("hidden");
  });

  it("hides everything for a company account, even when otherwise eligible", () => {
    expect(
      resolveUpdateRequestUi({
        eligibility: eligible(true),
        request: request("pending"),
        isCompanyAccount: true,
      })
    ).toBe("hidden");
  });

  it("lets the banner win when a request exists but eligibility failed", () => {
    expect(
      resolveUpdateRequestUi({
        eligibility: null,
        request: request("pending"),
        isCompanyAccount: false,
      })
    ).toBe("pending");
  });
});

describe("readApiRefusal", () => {
  it("reads field validation errors", () => {
    const r = readApiRefusal({
      response: { status: 422, data: { message: "x", errors: { receiver_tel: ["bad"] } } },
    });
    expect(r).toEqual({ kind: "fields", errors: { receiver_tel: ["bad"] } });
  });

  it("reads a domain refusal", () => {
    const r = readApiRefusal({
      response: { status: 422, data: { message: "nope", reason: "branch_same_as_current" } },
    });
    expect(r).toEqual({ kind: "reason", reason: "branch_same_as_current", message: "nope" });
  });

  it("does not mistake a validation body for a reason body", () => {
    const r = readApiRefusal({
      response: { status: 422, data: { message: "x", errors: {} } },
    });
    // `errors` present but empty still must not be read as a reason refusal
    expect(r.kind).not.toBe("reason");
  });

  it("falls back to other for an unrecognised error", () => {
    expect(readApiRefusal({ response: { status: 500, data: {} } })).toEqual({ kind: "other" });
    expect(readApiRefusal(new Error("network"))).toEqual({ kind: "other" });
  });
});

describe("retry and stale-branch rules", () => {
  it("treats only shipment_busy as retryable", () => {
    expect(isRetryableReason("shipment_busy")).toBe(true);
    expect(isRetryableReason("already_requested")).toBe(false);
    expect(isRetryableReason("no_change")).toBe(false);
  });

  it("sends the user back to step 1 on the four branch codes", () => {
    for (const r of [
      "branch_inactive",
      "branch_blocked",
      "branch_same_as_start",
      "branch_same_as_current",
    ]) {
      expect(isStaleBranchReason(r)).toBe(true);
    }
    expect(isStaleBranchReason("not_arrived")).toBe(false);
  });
});

describe("pinStepFor", () => {
  it("asks for the PIN when the account has one", () => {
    expect(pinStepFor(true)).toBe("enter");
  });

  it("creates a PIN first when the account has none", () => {
    expect(pinStepFor(false)).toBe("create");
  });

  it("shows no step when the server has the PIN step off (null) or is older (absent)", () => {
    expect(pinStepFor(null)).toBe("none");
    expect(pinStepFor(undefined)).toBe("none");
  });
});

describe("isValidPin", () => {
  it("accepts exactly 6 digits, including a leading 0", () => {
    expect(isValidPin("123456")).toBe(true);
    expect(isValidPin("012345")).toBe(true);
  });

  it("rejects anything else", () => {
    for (const p of ["", "12345", "1234567", "12a456", " 12345", "12345 "]) {
      expect(isValidPin(p)).toBe(false);
    }
  });
});

describe("PIN refusal reasons", () => {
  it("tells pin_invalid and pin_required apart", () => {
    expect(isPinInvalidReason("pin_invalid")).toBe(true);
    expect(isPinInvalidReason("pin_required")).toBe(false);
    expect(isPinRequiredReason("pin_required")).toBe(true);
    expect(isPinRequiredReason("pin_invalid")).toBe(false);
  });

  it("reads a PIN refusal as a reason, not a field error", () => {
    const refusal = readApiRefusal({
      response: { status: 422, data: { message: "wrong", reason: "pin_invalid" } },
    });
    expect(refusal).toEqual({ kind: "reason", reason: "pin_invalid", message: "wrong" });
  });
});

import { statusLabelKey, statusTagColor, HISTORY_STATUSES } from "../updateRequest";
import en from "@/locales/en";
import lo from "@/locales/lo";
import zh from "@/locales/zh";

describe("history status tags", () => {
  it("cancelled has its own label and is never shown as pending", () => {
    expect(statusLabelKey("cancelled")).toBe("changeDestination.filterCancelled");
    expect(statusLabelKey("cancelled")).not.toBe(statusLabelKey("pending"));
    expect(statusTagColor("cancelled")).not.toBe(statusTagColor("pending"));
  });

  it("an unknown status has no label key (shown raw) and a neutral colour", () => {
    expect(statusLabelKey("something_new")).toBeNull();
    expect(statusTagColor("something_new")).toBe("default");
  });

  it("every tab status has a label in all three languages", () => {
    for (const locale of [en, lo, zh] as any[]) {
      for (const s of HISTORY_STATUSES) {
        const key = (statusLabelKey(s) as string).split(".")[1];
        expect(locale.changeDestination[key], `${s}`).toBeTruthy();
      }
    }
  });
});
