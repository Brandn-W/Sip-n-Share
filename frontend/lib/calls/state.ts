import { atom } from "jotai";
import type { DeviceManager } from "@azure/communication-calling";

export const deviceManagerAtom = atom<DeviceManager | null>(null);
