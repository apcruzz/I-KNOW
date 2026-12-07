import { describe, expect, it, beforeEach } from "vitest";
import { useScene, validateCommand } from "./scene";
// Exercise behavior through the same command boundary used by the assistant.
describe("scene commands and selection", () => {
  beforeEach(() => useScene.getState().reset());
  it("selects a known component", () => {
    expect(
      useScene.getState().execute({ action: "select", componentId: "blades" }),
    ).toBe(true);
    expect(useScene.getState().selected).toBe("blades");
  });
  it("rejects unknown components and invalid commands without changing state", () => {
    expect(
      useScene.getState().execute({ action: "select", componentId: "unknown" }),
    ).toBe(false);
    expect(useScene.getState().selected).toBeNull();
    expect(validateCommand({ action: "explode", value: 2 })).toBeNull();
    expect(validateCommand({ action: "speed", value: "turbo" })).toBeNull();
  });
  it("reassembles and resets the scene", () => {
    useScene.getState().execute({ action: "explode", value: 1 });
    useScene.getState().execute({ action: "speed", value: "high" });
    useScene.getState().execute({ action: "reset" });
    expect(useScene.getState().exploded).toBe(0);
    expect(useScene.getState().speed).toBe("off");
  });
});
