import {
  Call,
  CallAgent,
  DeviceManager,
  LocalVideoStream,
  VideoStreamRenderer,
} from "@azure/communication-calling";
import { atom } from "jotai";

const callAgentAtom = atom<CallAgent | null>(null);
const callAtom = atom<Call | null>(null);
const deviceManagerAtom = atom<DeviceManager | null>(null);
const localStreamAtom = atom<LocalVideoStream | null>(null);
const localStreamRendererAtom = atom<VideoStreamRenderer | null>(null);

export { callAgentAtom, callAtom, deviceManagerAtom, localStreamAtom, localStreamRendererAtom };
