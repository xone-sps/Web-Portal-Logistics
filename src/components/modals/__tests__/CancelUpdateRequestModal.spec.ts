import { describe, it, expect, vi, beforeEach } from "vitest";
import { mount, flushPromises } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import Antd from "ant-design-vue";

// antd reads matchMedia at mount; jsdom has none.
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (q: string) => ({
    matches: false, media: q, onchange: null,
    addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {},
    dispatchEvent() { return false; },
  }),
});
const { post, get } = vi.hoisted(() => ({ post: vi.fn(), get: vi.fn() }));
vi.mock("@/plugins/axios", () => ({ optionalApi: { post, get }, api: { post, get } }));

import { i18n } from "@/locales";
import Modal from "@/components/modals/CancelUpdateRequestModal.vue";

const CANCEL = "v2/auth/users/me/shipments/HAL1/update-request/cancel";
const ModalStub = { props: ["open"], template: "<div class='modal-stub'><slot /></div>" };

async function setup(eligibility: () => Promise<any>) {
  get.mockImplementation((url: string) =>
    url.endsWith("/eligibility") ? eligibility() : Promise.reject({ response: { status: 404 } })
  );
  const pinia = createPinia();
  setActivePinia(pinia);
  const w = mount(Modal, {
    props: { modelValue: false, shipmentNumber: "HAL1" },
    global: { plugins: [pinia, i18n, Antd], stubs: { "a-modal": ModalStub } },
    attachTo: document.body,
  });
  await w.setProps({ modelValue: true });
  await flushPromises();
  return { w, vm: w.vm as any };
}
const withPin = (has_pin: any) => () =>
  Promise.resolve({ data: { can_update: false, reason: "already_requested", message: "x", has_pin } });

const cancelCalls = () => post.mock.calls.filter((c) => c[0] === CANCEL);
const cancelled = { data: { id: 7, status: "cancelled" } };

describe("CancelUpdateRequestModal", () => {
  beforeEach(() => { post.mockReset(); get.mockReset(); });

  it("PIN off (has_pin null) → cancels with no header and reports the cancelled request", async () => {
    post.mockResolvedValue(cancelled);
    const { w, vm } = await setup(withPin(null));
    expect(vm.step).toBe("confirm");
    await vm.handleConfirm(); await flushPromises();
    expect(cancelCalls()).toHaveLength(1);
    expect(cancelCalls()[0][2]).toBeUndefined();
    expect(vm.step).toBe("done");
    expect(w.emitted("cancelled")?.[0]).toEqual([cancelled.data]);
  });

  it("has_pin true → asks for the PIN, sends it as the header, and keeps it nowhere", async () => {
    post.mockResolvedValue(cancelled);
    const { vm } = await setup(withPin(true));
    await vm.handleConfirm(); await flushPromises();
    expect(post).not.toHaveBeenCalled();
    expect(vm.pinMode).toBe("enter");
    vm.pinValue = "012345";
    await vm.confirmPin(); await flushPromises();
    expect(cancelCalls()).toHaveLength(1);
    expect(cancelCalls()[0][2]).toEqual({ headers: { pin: "012345" } });
    expect(vm.pinValue).toBe("");
    expect(vm.step).toBe("done");
  });

  it("has_pin false → creates the PIN first, then cancels with it", async () => {
    post.mockImplementation((url: string) =>
      url === "create/pin" ? Promise.resolve({ data: {} }) : Promise.resolve(cancelled)
    );
    const { vm } = await setup(withPin(false));
    await vm.handleConfirm(); await flushPromises();
    expect(vm.pinMode).toBe("create");
    vm.pinValue = "111222"; vm.pinConfirmValue = "111222";
    await vm.confirmPin(); await flushPromises();
    expect(post.mock.calls.map((c) => c[0])).toEqual(["create/pin", CANCEL]);
    expect(cancelCalls()[0][2]).toEqual({ headers: { pin: "111222" } });
  });

  it("never cancels before the PIN is created, and not at all if creating it fails", async () => {
    let finishCreate: any;
    post.mockImplementation((url: string) =>
      url === "create/pin" ? new Promise((r, j) => (finishCreate = { r, j })) : Promise.resolve(cancelled)
    );
    const { vm } = await setup(withPin(false));
    await vm.handleConfirm(); await flushPromises();
    vm.pinValue = "111222"; vm.pinConfirmValue = "111222";
    const pending = vm.confirmPin(); await flushPromises();
    expect(cancelCalls()).toHaveLength(0);
    finishCreate.j({ response: { status: 500 } });
    await pending; await flushPromises();
    expect(cancelCalls()).toHaveLength(0);
    expect(vm.pinMode).toBe("create");
  });

  it("closing the dialog while the PIN is being created sends no cancel", async () => {
    let finishCreate: any;
    post.mockImplementation((url: string) =>
      url === "create/pin" ? new Promise((r) => (finishCreate = r)) : Promise.resolve(cancelled)
    );
    const { w, vm } = await setup(withPin(false));
    await vm.handleConfirm(); await flushPromises();
    vm.pinValue = "111222"; vm.pinConfirmValue = "111222";
    const pending = vm.confirmPin(); await flushPromises();
    await w.setProps({ modelValue: false });
    finishCreate({ data: {} }); await pending; await flushPromises();
    expect(cancelCalls()).toHaveLength(0);
  });

  it("a success that lands after the dialog was closed still reports, but leaves the dialog alone", async () => {
    let finish: any;
    post.mockImplementation(() => new Promise((r) => (finish = r)));
    const { w, vm } = await setup(withPin(null));
    const pending = vm.handleConfirm(); await flushPromises();
    await w.setProps({ modelValue: false });
    await w.setProps({ modelValue: true }); await flushPromises();
    finish(cancelled); await pending; await flushPromises();
    expect(w.emitted("cancelled")?.[0]).toEqual([cancelled.data]);
    expect(vm.step).toBe("confirm");
  });

  it("wrong PIN → asks again with the server's message", async () => {
    post.mockRejectedValue({ response: { status: 422, data: { reason: "pin_invalid", message: "bad pin" } } });
    const { vm } = await setup(withPin(true));
    await vm.handleConfirm(); vm.pinValue = "000000";
    await vm.confirmPin(); await flushPromises();
    expect(vm.pinMode).toBe("enter");
    expect(vm.pinError).toBe("bad pin");
    expect(vm.step).toBe("confirm");
  });

  it("pin_required on a has_pin null answer → switches to creating a PIN", async () => {
    post.mockRejectedValueOnce({ response: { status: 422, data: { reason: "pin_required", message: "need pin" } } });
    const { vm } = await setup(withPin(null));
    await vm.handleConfirm(); await flushPromises();
    expect(vm.pinMode).toBe("create");
  });

  it("a domain refusal shows the server's sentence and asks the caller to re-read", async () => {
    post.mockRejectedValue({ response: { status: 422, data: { reason: "not_pending", message: "already decided" } } });
    const { w, vm } = await setup(withPin(null));
    await vm.handleConfirm(); await flushPromises();
    expect(vm.refusalMessage).toBe("already decided");
    expect(vm.step).toBe("confirm");
    expect(w.emitted("refresh")).toHaveLength(1);
    expect(w.emitted("cancelled")).toBeUndefined();
  });

  it("cannot read the PIN step → refuses to continue and never sends the cancel", async () => {
    const { vm } = await setup(() => Promise.reject({ response: { status: 500 } }));
    expect(vm.step).toBe("unavailable");
    expect(post).not.toHaveBeenCalled();
  });

  it("closing while the PIN step loads ignores the late answer", async () => {
    let resolve: any;
    const { w, vm } = await setup(() => new Promise((r) => (resolve = r)));
    expect(vm.step).toBe("loading");
    await w.setProps({ modelValue: false });
    resolve({ data: { has_pin: true } }); await flushPromises();
    expect(vm.step).toBe("loading");
  });
});
