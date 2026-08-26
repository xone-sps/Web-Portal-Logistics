/**
 * Client-side presentation rules for ແຈ້ງບິນຕ່າງປະເທດ.
 *
 * Nothing here duplicates a server-published label: `status_label` on a bill row is
 * already localised by the backend (INTEGRATION.md §2.4b) and is printed as-is. What
 * lives here is the zone table (flag + i18n key) and the two list tabs, neither of
 * which the API publishes.
 */

import type { InternationalBillStatus, ZoneCode } from "@/types/internationalShipment";

export interface ZoneMeta {
  code: ZoneCode;
  /** Emoji flag — avoids shipping three more image assets for a chip. */
  flag: string;
  labelKey: string;
  /** Vendor platforms shown as a hint under the zone's input list. */
  platformsKey: string;
  /**
   * Whether the zone has an origin branch configured server-side. All three are
   * live: INTEGRATION.md §1 still carries a "vn is not configured yet" note, but
   * backend has since enabled it — confirmed 2026-08-26. A zone turned off here
   * keeps its tab and shows a warning instead of silently collecting numbers that
   * would come back in `failed` with `no_branch_for_zone`.
   */
  available: boolean;
}

export const ZONES: ZoneMeta[] = [
  { code: "ch", flag: "🇨🇳", labelKey: "international.zone.ch", platformsKey: "international.platforms.ch", available: true },
  { code: "th", flag: "🇹🇭", labelKey: "international.zone.th", platformsKey: "international.platforms.th", available: true },
  { code: "vn", flag: "🇻🇳", labelKey: "international.zone.vn", platformsKey: "international.platforms.vn", available: true },
];

export const ZONE_BY_CODE: Record<ZoneCode, ZoneMeta> = ZONES.reduce(
  (map, zone) => ({ ...map, [zone.code]: zone }),
  {} as Record<ZoneCode, ZoneMeta>
);

/**
 * The list tabs. `all` sends no `status` param; the other two send their own key.
 * `failed` gets no tab on purpose — it is always empty (§2.4b).
 */
export type BillTabKey = "all" | InternationalBillStatus;

export interface BillTab {
  key: BillTabKey;
  labelKey: string;
  /** Which `counts` field feeds the badge. */
  countKey: keyof import("@/types/internationalShipment").BillCounts;
}

export const BILL_TABS: BillTab[] = [
  { key: "all", labelKey: "international.tab.all", countKey: "all" },
  { key: "pending", labelKey: "international.tab.pending", countKey: "pending" },
  { key: "created_bill", labelKey: "international.tab.createdBill", countKey: "created_bill" },
];

/** Ant-Design tag colours per status. */
export const STATUS_COLOR: Record<InternationalBillStatus, string> = {
  pending: "orange",
  created_bill: "green",
  failed: "red",
};

/** A single request may carry at most 3 groups, 100 numbers each (§2.2). */
export const MAX_NUMBERS_PER_ZONE = 100;
export const MAX_TRACKING_NUMBER_LENGTH = 100;
