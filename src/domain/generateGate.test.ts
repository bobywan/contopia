import { generateGate } from "./generateGate";

const ok = { hasKey: true, offline: false, contextOk: true, busy: false };

describe("generateGate", () => {
  it("lets the parent generate when everything is ready", () => {
    expect(generateGate(ok)).toBe("generate");
  });

  it("sends the parent to the key screen when no key is saved", () => {
    expect(generateGate({ ...ok, hasKey: false })).toBe("needKey");
  });

  it("disables generation while the key is still loading", () => {
    expect(generateGate({ ...ok, hasKey: undefined })).toBe("disabled");
  });

  it("disables generation offline, even without a key", () => {
    expect(generateGate({ ...ok, offline: true })).toBe("disabled");
    expect(generateGate({ ...ok, offline: true, hasKey: false })).toBe("disabled");
  });

  it("asks for the missing setup before the key", () => {
    expect(generateGate({ ...ok, contextOk: false, hasKey: false })).toBe("disabled");
  });

  it("disables generation while a request runs", () => {
    expect(generateGate({ ...ok, busy: true })).toBe("disabled");
  });
});
