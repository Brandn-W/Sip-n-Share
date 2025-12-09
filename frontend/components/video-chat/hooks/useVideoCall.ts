import { useState, useCallback } from "react";
import { AzureCommunicationTokenCredential } from "@azure/communication-common";
import type { Call } from "@azure/communication-calling";
import type { Room } from "@/types/room";
import { getToken, joinRoom } from "@/lib/calls/rooms";
import { createLocalVideoStream } from "@/lib/calls/stream";
import { BACKEND_URL } from "@/config";
import type { VideoContainerId } from "../types";
import {
  displayLocalVideoStream,
  removeLocalVideoStream,
  subscribeToRemoteParticipant,
} from "../utils/videoStreamRenderer";

interface UseVideoCallOptions {
  localVideoContainerId: VideoContainerId;
  remoteVideoContainerId: VideoContainerId;
}

/**
 * Custom hook to manage video call state and operations
 */
export function useVideoCall({
  localVideoContainerId,
  remoteVideoContainerId,
}: UseVideoCallOptions) {
  const [call, setCall] = useState<Call | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const handleJoin = useCallback(
    async (room: Room) => {
      setJoinError(null);
      setIsJoining(true);

      try {
        // Get access token
        const token = await getToken(`${BACKEND_URL}/acs-token`);
        console.log("[handleJoin] Joining room:", room.id, token.identity);

        // Add user to room
        await joinRoom(room.id, token.identity);
        console.log("[handleJoin] Added user to room:", room.id, token.identity);

        // Initialize call client
        const { CallClient } = await import("@azure/communication-calling");
        const callClient = new CallClient();
        const tokenCredential = new AzureCommunicationTokenCredential(token.token);

        // Create call agent
        const callAgent = await callClient.createCallAgent(tokenCredential);
        const deviceManager = await callClient.getDeviceManager();

        // Request device permissions
        await deviceManager.askDevicePermission({
          audio: true,
          video: true,
        });

        // Setup local video stream
        const localVideoStream = await createLocalVideoStream(deviceManager);
        const videoOptions = localVideoStream
          ? { localVideoStreams: [localVideoStream] }
          : undefined;

        // Join the room call
        const roomCallLocator = { roomId: room.id.trim() };
        const newCall = callAgent.join(roomCallLocator, { videoOptions });

        console.log("Call joined:", newCall);
        setCall(newCall);

        // Display existing local video streams
        newCall.localVideoStreams.forEach(async (stream) => {
          console.log("Local video stream:", stream);
          await displayLocalVideoStream(stream, localVideoContainerId);
        });

        // Handle local video stream updates
        newCall.on("localVideoStreamsUpdated", (e) => {
          e.added.forEach(async (lvs) => {
            await displayLocalVideoStream(lvs, localVideoContainerId);
          });
          e.removed.forEach((lvs) => {
            removeLocalVideoStream(lvs);
          });
        });

        // Subscribe to existing remote participants
        newCall.remoteParticipants.forEach((remoteParticipant) => {
          subscribeToRemoteParticipant(remoteParticipant, remoteVideoContainerId);
        });

        // Handle remote participant updates
        newCall.on("remoteParticipantsUpdated", (e) => {
          e.added.forEach((remoteParticipant) => {
            subscribeToRemoteParticipant(remoteParticipant, remoteVideoContainerId);
          });
          e.removed.forEach((remoteParticipant) => {
            console.log("Remote participant removed from the call.", remoteParticipant.displayName);
          });
        });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to join room";
        console.error("Error joining room:", error);
        setJoinError(errorMessage);
      } finally {
        setIsJoining(false);
      }
    },
    [localVideoContainerId, remoteVideoContainerId]
  );

  const clearError = useCallback(() => {
    setJoinError(null);
  }, []);

  return {
    call,
    isJoining,
    joinError,
    handleJoin,
    clearError,
  };
}
