import { describe, it, expect, vi, beforeEach } from "vitest";
import { createPinia, setActivePinia } from "pinia";

const { post, get } = vi.hoisted(() => ({ post: vi.fn(), get: vi.fn() }));
vi.mock("@/plugins/axios", () => ({ optionalApi: { post, get } }));

import { useUpdateRequestStore } from "../updateRequestStore";

const url = "v2/auth/users/me/shipments/HAL123/update-request";

describe("updateRequestStore — PIN", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    post.mockReset();
    post.mockResolvedValue({ data: { id: 1, status: "pending" } });
  });

  it("sends the PIN as a header on the submit call", async () => {
    const store = useUpdateRequestStore();
    await store.submit("HAL123", { receiver_name: "A" }, "012345");
    expect(post).toHaveBeenCalledWith(url, { receiver_name: "A" }, { headers: { pin: "012345" } });
  });

  it("sends no header when there is no PIN", async () => {
    const store = useUpdateRequestStore();
    await store.submit("HAL123", { receiver_name: "A" });
    expect(post).toHaveBeenCalledWith(url, { receiver_name: "A" }, undefined);
  });

  it("never keeps the PIN in store state", async () => {
    const store = useUpdateRequestStore();
    await store.submit("HAL123", { receiver_name: "A" }, "987654");
    expect(JSON.stringify(store.$state)).not.toContain("987654");
  });

  it("creates a PIN and marks the eligibility as having one", async () => {
    const store = useUpdateRequestStore();
    store.eligibility = { can_update: true, reason: null, message: null, has_pin: false };
    await store.createPin("123456", "123456");
    expect(post).toHaveBeenCalledWith("create/pin", { pin: "123456", pin_confirmation: "123456" });
    expect(store.eligibility.has_pin).toBe(true);
    expect(JSON.stringify(store.$state)).not.toContain("123456");
  });

  it("leaves has_pin alone when creating the PIN fails", async () => {
    post.mockRejectedValueOnce({ response: { status: 400 } });
    const store = useUpdateRequestStore();
    store.eligibility = { can_update: true, reason: null, message: null, has_pin: false };
    await expect(store.createPin("123456", "123456")).rejects.toBeTruthy();
    expect(store.eligibility.has_pin).toBe(false);
  });
});

const HISTORY = "v2/auth/users/me/shipments/update-requests";
const page = (over: any = {}) => ({
  data: {
    data: [{ id: 9, status: "cancelled", shipment_number: "HAL9" }],
    meta: { current_page: 2, last_page: 3, per_page: 15, total: 31 },
    counts: { pending: 1, approved: 2, rejected: 3, cancelled: 4, other: 0, all: 9 },
    ...over,
  },
});

describe("updateRequestStore — history list", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    get.mockReset();
  });

  it("sends status, trimmed q, page and per_page — never cursor params", async () => {
    get.mockResolvedValue(page());
    const store = useUpdateRequestStore();
    await store.fetchList({ status: "cancelled", query: "  HAL9 ", page: 2 });
    expect(get).toHaveBeenCalledWith(HISTORY, {
      params: { status: "cancelled", q: "HAL9", page: 2, per_page: 15 },
    });
  });

  it("omits status and q when empty", async () => {
    get.mockResolvedValue(page());
    await useUpdateRequestStore().fetchList();
    expect(get.mock.calls[0][1]).toEqual({ params: { page: 1, per_page: 15 } });
  });

  it("reads rows, meta.total, the current page and the counts", async () => {
    get.mockResolvedValue(page());
    const store = useUpdateRequestStore();
    await store.fetchList({ page: 2 });
    expect(store.list.map((r) => r.id)).toEqual([9]);
    expect(store.listPagination.totalItems).toBe(31);
    expect(store.listPagination.currentPage).toBe(2);
    expect(store.listCounts.cancelled).toBe(4);
    expect(store.listCounts.all).toBe(9);
  });

  it("an older answer never overwrites a newer one", async () => {
    let slow: any;
    get
      .mockImplementationOnce(() => new Promise((r) => (slow = r)))
      .mockResolvedValueOnce(page({ data: [{ id: 2, status: "approved", shipment_number: "B" }] }));
    const store = useUpdateRequestStore();
    const first = store.fetchList({ status: "pending" });
    await store.fetchList({ status: "approved" });
    slow(page({ data: [{ id: 1, status: "pending", shipment_number: "A" }] }));
    await first;
    expect(store.list.map((r) => r.id)).toEqual([2]);
    expect(store.listLoading).toBe(false);
  });

  it("an older FAILURE never wipes a newer answer", async () => {
    let slow: any;
    get
      .mockImplementationOnce(() => new Promise((_, j) => (slow = j)))
      .mockResolvedValueOnce(page());
    const store = useUpdateRequestStore();
    const first = store.fetchList({ status: "pending" });
    await store.fetchList({ status: "approved", page: 2 });
    slow({ response: { status: 404 } });
    await first;
    expect(store.listAvailable).toBe(true);
    expect(store.list.map((r) => r.id)).toEqual([9]);
    expect(store.listCounts.all).toBe(9);
    expect(store.listPagination.totalItems).toBe(31);
  });

  it("a page that emptied under us falls back to the last page with rows", async () => {
    get
      .mockResolvedValueOnce(page({ data: [], meta: { current_page: 2, last_page: 1, per_page: 15, total: 15 } }))
      .mockResolvedValueOnce(page({ meta: { current_page: 1, last_page: 1, per_page: 15, total: 15 } }));
    const store = useUpdateRequestStore();
    await store.fetchList({ status: "pending", page: 2 });
    expect(get.mock.calls[1][1].params.page).toBe(1);
    expect(get.mock.calls[1][1].params.status).toBe("pending");
    expect(store.listPagination.currentPage).toBe(1);
    expect(store.list).toHaveLength(1);
  });

  it("404 (feature off) marks the list unavailable instead of throwing", async () => {
    get.mockRejectedValue({ response: { status: 404 } });
    const store = useUpdateRequestStore();
    await store.fetchList();
    expect(store.listAvailable).toBe(false);
    expect(store.list).toEqual([]);
  });
});

describe("updateRequestStore — cancel", () => {
  const cancelUrl = `${url}/cancel`;

  beforeEach(() => {
    setActivePinia(createPinia());
    post.mockReset();
    get.mockReset();
    post.mockResolvedValue({ data: { id: 1, status: "cancelled" } });
  });

  it("posts to cancel with the PIN header and keeps the PIN nowhere", async () => {
    const store = useUpdateRequestStore();
    await store.cancel("HAL123", "246810");
    expect(post).toHaveBeenCalledWith(cancelUrl, {}, { headers: { pin: "246810" } });
    expect(JSON.stringify(store.$state)).not.toContain("246810");
  });

  it("sends no header without a PIN", async () => {
    await useUpdateRequestStore().cancel("HAL123");
    expect(post).toHaveBeenCalledWith(cancelUrl, {}, undefined);
  });

  it("replaces the drawer's request only when it is the same bill", async () => {
    const store = useUpdateRequestStore();
    store.shipmentNumber = "HAL123";
    store.request = { id: 1, status: "pending" } as any;
    await store.cancel("HAL123");
    expect(store.request?.status).toBe("cancelled");

    store.shipmentNumber = "OTHER";
    store.request = { id: 5, status: "pending" } as any;
    await store.cancel("HAL123");
    expect(store.request?.id).toBe(5);
  });

  it("dedupes a double click onto one POST", async () => {
    const store = useUpdateRequestStore();
    await Promise.all([store.cancel("HAL123"), store.cancel("HAL123")]);
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("a just-cancelled row stays cancelled even if a stale re-read still says pending", async () => {
    post.mockResolvedValue({ data: { id: 41, status: "cancelled", processed_at: "x" } });
    get.mockResolvedValue(page({ data: [{ id: 41, status: "pending", shipment_number: "HAL41" }] }));
    const store = useUpdateRequestStore();
    await store.fetchList();
    await store.cancel("HAL41");
    expect(store.list[0].status).toBe("cancelled");
    await store.fetchList();
    expect(store.list[0].status).toBe("cancelled");
    expect(store.list[0].shipment_number).toBe("HAL41");
  });

  it("refreshRequest ignores an answer for a bill the drawer has left", async () => {
    let finish: any;
    get.mockImplementationOnce(() => new Promise((r) => (finish = r)));
    const store = useUpdateRequestStore();
    store.shipmentNumber = "HAL123";
    const pending = store.refreshRequest("HAL123");
    store.shipmentNumber = "OTHER";
    store.request = { id: 5, status: "pending" } as any;
    finish({ data: { id: 1, status: "approved" } });
    await pending;
    expect(store.request?.id).toBe(5);
  });

  it("fetchHasPin reads has_pin off eligibility, null when absent", async () => {
    const store = useUpdateRequestStore();
    get.mockResolvedValueOnce({ data: { can_update: false, has_pin: true } });
    expect(await store.fetchHasPin("HAL123")).toBe(true);
    get.mockResolvedValueOnce({ data: { can_update: false } });
    expect(await store.fetchHasPin("HAL123")).toBeNull();
    expect(get).toHaveBeenCalledWith(`${url}/eligibility`);
  });
});
