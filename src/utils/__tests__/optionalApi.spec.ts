import { describe, it, expect, vi } from "vitest";
import axios from "axios";
import { setupAuthInterceptor } from "@/api/interceptors/auth.interceptor";

vi.mock("@/stores/useUserStore", () => ({
  useUserStore: () => ({ token: "t", refreshTokenAction: vi.fn() }),
}));
vi.mock("@/locales", () => ({ STORAGE_KEY: "k", toBackendLocale: () => "lo" }));

/**
 * A 401 from an optional call must never reach the refresh/logout cascade, or a
 * disabled side feature signs the user out of a page that was working.
 */
describe("setupAuthInterceptor", () => {
  it("installs a response interceptor by default", () => {
    const i = axios.create();
    const before = (i.interceptors.response as any).handlers.length;
    setupAuthInterceptor(i);
    expect((i.interceptors.response as any).handlers.length).toBe(before + 1);
  });

  it("installs NO response interceptor when handleAuthErrors is false", () => {
    const i = axios.create();
    const before = (i.interceptors.response as any).handlers.length;
    setupAuthInterceptor(i, { handleAuthErrors: false });
    expect((i.interceptors.response as any).handlers.length).toBe(before);
  });

  it("still attaches the auth request interceptor when opted out", () => {
    const i = axios.create();
    const before = (i.interceptors.request as any).handlers.length;
    setupAuthInterceptor(i, { handleAuthErrors: false });
    expect((i.interceptors.request as any).handlers.length).toBe(before + 1);
  });
});
