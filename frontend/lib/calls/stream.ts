import type { DeviceManager } from "@azure/communication-calling";

export async function createLocalVideoStream(deviceManager: DeviceManager | null | undefined) {
  const { LocalVideoStream } = await import("@azure/communication-calling");
  const cameras = await deviceManager?.getCameras();
  const camera = cameras?.[0];
  if (camera) {
    return new LocalVideoStream(camera);
  }

  throw new Error(`No camera device found on the system`);
}
