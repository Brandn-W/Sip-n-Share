import type { Call, LocalVideoStream, RemoteParticipant } from "@azure/communication-calling";

export type VideoContainerId = "video-container";

export interface VideoCallState {
  call: Call | null;
  isJoining: boolean;
  joinError: string | null;
}

export interface VideoStreamHandlers {
  displayLocalVideoStream: (
    stream: LocalVideoStream,
    containerId: VideoContainerId
  ) => Promise<void>;
  removeLocalVideoStream: (stream: LocalVideoStream) => Promise<void>;
  subscribeToRemoteParticipant: (
    participant: RemoteParticipant,
    containerId: VideoContainerId
  ) => void;
}
