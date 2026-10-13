import { describe, it, expect, vi, beforeEach } from "vitest";
import { createPinia, setActivePinia } from "pinia";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("@/plugins/axios", () => ({ optionalApi: { post, get: vi.fn() } }));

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
