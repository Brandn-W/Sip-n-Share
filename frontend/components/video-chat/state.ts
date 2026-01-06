import { DeviceManager } from "@azure/communication-calling";
import { atom } from "jotai";

const deviceManagerAtom = atom<DeviceManager | null>(null);

export { deviceManagerAtom };
