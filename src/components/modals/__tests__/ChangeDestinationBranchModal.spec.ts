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
import Modal from "@/components/modals/ChangeDestinationBranchModal.vue";
import { useUpdateRequestStore } from "@/stores/parcel/updateRequestStore";

const SUBMIT = "v2/auth/users/me/shipments/HAL1/update-request";
let elig: any;

// a-modal teleports its body out of the wrapper; render it inline instead.
const ModalStub = { props: ["open"], template: "<div class='modal-stub'><slot /></div>" };

async function setup(hasPin: any) {
  elig = { can_update: true, reason: null, message: null, has_pin: hasPin,
    current: { receiver_name: "Old", receiver_tel: "20111111", cod_amount: 0 } };
  get.mockImplementation((url: string) => {
    if (url.endsWith("/eligibility")) return Promise.resolve({ data: elig });
    if (url.endsWith("/branches")) return Promise.resolve({ data: [] });
    return Promise.reject({ response: { status: 404 } });
  });
  const pinia = createPinia();
  setActivePinia(pinia);
  const w = mount(Modal, {
    props: { modelValue: false, parcel: { bill_number: "HAL1" } },
    global: { plugins: [pinia, i18n, Antd], stubs: { "a-modal": ModalStub } },
    attachTo: document.body,
  });
  await w.setProps({ modelValue: true });
  await flushPromises();
  const vm: any = w.vm;
  vm.form.receiverName = "New name";
  await flushPromises();
  vm.goToReview();
  await flushPromises();
  return { w, vm, store: useUpdateRequestStore() };
}

const submitCalls = () => post.mock.calls.filter((c) => c[0] === SUBMIT);
const pinInputs = (w: any) => w.findAll("input[type=password]");

/**
 * The PIN step of the change-request modal.
 * Contract: backend docs/SHIPMENT_UPDATE_REQUEST_PIN_PORTAL_HANDOFF.md.
 */
describe("ChangeDestinationBranchModal — PIN step", () => {
  beforeEach(() => { post.mockReset(); get.mockReset(); });

  it("A: has_pin null → no step, no header", async () => {
    post.mockResolvedValue({ data: { id: 1 } });
    const { vm } = await setup(null);
    expect(vm.step).toBe("review");
    await vm.handleConfirm(); await flushPromises();
    expect(submitCalls()).toHaveLength(1);
    expect(submitCalls()[0][2]).toBeUndefined();
    expect(vm.step).toBe("success");
  });

  it("A2: has_pin absent → no step, no header", async () => {
    post.mockResolvedValue({ data: { id: 1 } });
    const { vm } = await setup(undefined);
    await vm.handleConfirm(); await flushPromises();
    expect(submitCalls()[0][2]).toBeUndefined();
  });

  it("B: has_pin true → enter; Enter + click post once with header; attrs reach <input>", async () => {
    let resolve: any; post.mockImplementation(() => new Promise((r) => (resolve = r)));
    const { w, vm } = await setup(true);
    await vm.handleConfirm(); await flushPromises();
    expect(post).not.toHaveBeenCalled();
    expect(vm.pinMode).toBe("enter");
    const inputs = pinInputs(w);
    expect(inputs).toHaveLength(1);
    const el = inputs[0].element as HTMLInputElement;
    expect(el.getAttribute("inputmode")).toBe("numeric");
    expect(el.getAttribute("autocomplete")).toBe("new-password");
    await inputs[0].setValue("012345");
    expect(vm.pinValue).toBe("012345");
    await inputs[0].trigger("keydown", { keyCode: 13 });
    const btn = w.findAll("button").find((b: any) => b.text().includes(i18n.global.t("changeDestination.confirmSubmit")));
    await btn!.trigger("click");
    await flushPromises();
    expect(submitCalls()).toHaveLength(1);
    expect(submitCalls()[0][2]).toEqual({ headers: { pin: "012345" } });
    resolve({ data: { id: 1 } }); await flushPromises();
    expect(vm.step).toBe("success");
    expect(vm.pinValue).toBe("");
  });

  it("H: a typed non-digit is removed from the screen too, not only from the value", async () => {
    const { w, vm } = await setup(true);
    await vm.handleConfirm(); await flushPromises();
    const inp = pinInputs(w)[0];
    await inp.setValue("12345");
    await inp.setValue("12345a");
    await flushPromises();
    expect(vm.pinValue).toBe("12345");
    expect((inp.element as HTMLInputElement).value).toBe("12345");
  });

  it("C: pin_invalid → enter again, message, form kept, step review", async () => {
    post.mockRejectedValueOnce({ response: { status: 422, data: { message: "wrong pin", reason: "pin_invalid" } } });
    const { vm } = await setup(true);
    await vm.handleConfirm(); vm.pinValue = "111111";
    await vm.confirmPin(); await flushPromises();
    expect(vm.pinMode).toBe("enter");
    expect(vm.pinError).toBe("wrong pin");
    expect(vm.step).toBe("review");
    expect(vm.form.receiverName).toBe("New name");
    expect(vm.pinValue).toBe("");
  });

  it("D: has_pin false → create then submit with the new pin", async () => {
    post.mockResolvedValue({ data: { id: 1 } });
    const { vm, store } = await setup(false);
    await vm.handleConfirm();
    expect(vm.pinMode).toBe("create");
    vm.pinValue = "222222"; vm.pinConfirmValue = "222222";
    await vm.confirmPin(); await flushPromises();
    expect(post.mock.calls[0]).toEqual(["create/pin", { pin: "222222", pin_confirmation: "222222" }]);
    expect(submitCalls()[0][2]).toEqual({ headers: { pin: "222222" } });
    expect(store.eligibility?.has_pin).toBe(true);
    expect(vm.step).toBe("success");
  });

  it("E: create 400 → enter mode", async () => {
    post.mockRejectedValueOnce({ response: { status: 400, data: { message: "exists" } } });
    const { vm, store } = await setup(false);
    await vm.handleConfirm();
    vm.pinValue = "222222"; vm.pinConfirmValue = "222222";
    await vm.confirmPin(); await flushPromises();
    expect(vm.pinMode).toBe("enter");
    expect(store.eligibility?.has_pin).toBe(true);
    expect(submitCalls()).toHaveLength(0);
  });

  it("F: pin_required → create mode", async () => {
    post.mockRejectedValueOnce({ response: { status: 422, data: { message: "no pin", reason: "pin_required" } } });
    const { vm, store } = await setup(true);
    await vm.handleConfirm(); vm.pinValue = "111111";
    await vm.confirmPin(); await flushPromises();
    expect(vm.pinMode).toBe("create");
    expect(store.eligibility?.has_pin).toBe(false);
  });

  it("G: back-out sends nothing; close wipes pin", async () => {
    const { w, vm } = await setup(true);
    await vm.handleConfirm(); vm.pinValue = "123";
    vm.closePin();
    expect(post).not.toHaveBeenCalled();
    await vm.handleConfirm(); vm.pinValue = "999999";
    await w.setProps({ modelValue: false }); await flushPromises();
    expect(vm.pinValue).toBe("");
    expect(vm.pinMode).toBe(null);
  });

  it("I: create mode, Enter on the confirm field + click → one create, one submit", async () => {
    let resolveCreate: any;
    post.mockImplementation((url: string) =>
      url === "create/pin" ? new Promise((r) => (resolveCreate = r)) : Promise.resolve({ data: { id: 1 } }));
    const { w, vm } = await setup(false);
    await vm.handleConfirm(); await flushPromises();
    const inputs = pinInputs(w);
    expect(inputs).toHaveLength(2);
    await inputs[0].setValue("333333");
    await inputs[1].setValue("333333");
    await inputs[1].trigger("keydown", { keyCode: 13 });
    await vm.confirmPin();
    resolveCreate({ data: {} }); await flushPromises();
    expect(post.mock.calls.filter((c) => c[0] === "create/pin")).toHaveLength(1);
    expect(submitCalls()).toHaveLength(1);
  });

  it("J: stale-branch refusal under PIN → form step, pin closed", async () => {
    post.mockRejectedValueOnce({ response: { status: 422, data: { message: "inactive", reason: "branch_inactive" } } });
    const { vm } = await setup(true);
    await vm.handleConfirm(); vm.pinValue = "111111";
    await vm.confirmPin(); await flushPromises();
    expect(vm.step).toBe("form");
    expect(vm.pinMode).toBe(null);
    expect(vm.refusalMessage).toBe("inactive");
  });

  it("K: closing the modal while the PIN is being created sends no request", async () => {
    let resolveCreate: any;
    post.mockImplementation((url: string) =>
      url === "create/pin" ? new Promise((r) => (resolveCreate = r)) : Promise.resolve({ data: { id: 1 } }));
    const { w, vm } = await setup(false);
    await vm.handleConfirm();
    vm.pinValue = "444444"; vm.pinConfirmValue = "444444";
    const pending = vm.confirmPin();
    await flushPromises();
    await w.setProps({ modelValue: false }); await flushPromises();
    // Reopen (any bill) and touch the form before the late answer lands.
    await w.setProps({ modelValue: true }); await flushPromises();
    vm.form.receiverName = "Someone else";
    resolveCreate({ data: {} });
    await pending; await flushPromises();
    expect(submitCalls()).toHaveLength(0);
  });

  it("L: the request carries the form as reviewed, not as edited during PIN creation", async () => {
    let resolveCreate: any;
    post.mockImplementation((url: string) =>
      url === "create/pin" ? new Promise((r) => (resolveCreate = r)) : Promise.resolve({ data: { id: 1 } }));
    const { vm } = await setup(false);
    await vm.handleConfirm();
    vm.pinValue = "555555"; vm.pinConfirmValue = "555555";
    const pending = vm.confirmPin();
    await flushPromises();
    vm.form.receiverName = "Changed later";
    resolveCreate({ data: {} });
    await pending; await flushPromises();
    expect(submitCalls()).toHaveLength(1);
    expect(submitCalls()[0][1].receiver_name).toBe("New name");
  });
});
