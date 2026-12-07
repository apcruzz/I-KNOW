import { create } from "zustand";
import { componentById, type ComponentId } from "../data/appliances";
export type Speed = "off" | "low" | "medium" | "high";
export type SceneCommand =
  | { action: "select"; componentId: ComponentId }
  | { action: "explode"; value: number }
  | { action: "speed"; value: Speed }
  | { action: "reset" };
// Treat assistant commands as untrusted input before allowing them to change the scene.
export function validateCommand(input: unknown): SceneCommand | null {
  if (!input || typeof input !== "object") return null;
  const c = input as Record<string, unknown>;
  if (
    c.action === "select" &&
    typeof c.componentId === "string" &&
    componentById(c.componentId)
  )
    return { action: "select", componentId: c.componentId as ComponentId };
  if (
    c.action === "explode" &&
    typeof c.value === "number" &&
    Number.isFinite(c.value) &&
    c.value >= 0 &&
    c.value <= 1
  )
    return { action: "explode", value: c.value };
  if (
    c.action === "speed" &&
    ["off", "low", "medium", "high"].includes(String(c.value))
  )
    return { action: "speed", value: c.value as Speed };
  if (c.action === "reset") return { action: "reset" };
  return null;
}
interface SceneState {
  selected: ComponentId | null;
  exploded: number;
  speed: Speed;
  cameraKey: number;
  select: (id: ComponentId | null) => void;
  setExploded: (value: number) => void;
  setSpeed: (value: Speed) => void;
  reset: () => void;
  execute: (command: unknown) => boolean;
}
// Keep selection, animation and camera reset state shared between UI and 3D objects.
export const useScene = create<SceneState>((set, get) => ({
  selected: null,
  exploded: 0,
  speed: "off",
  cameraKey: 0,
  select: (id) => set({ selected: id }),
  setExploded: (value) => set({ exploded: Math.max(0, Math.min(1, value)) }),
  setSpeed: (speed) => set({ speed }),
  reset: () =>
    set((state) => ({
      selected: null,
      exploded: 0,
      speed: "off",
      cameraKey: state.cameraKey + 1,
    })),
  execute: (input) => {
    const c = validateCommand(input);
    if (!c) return false;
    if (c.action === "select") get().select(c.componentId);
    if (c.action === "explode") get().setExploded(c.value);
    if (c.action === "speed") get().setSpeed(c.value);
    if (c.action === "reset") get().reset();
    return true;
  },
}));
