import { useState, useCallback } from "react";
import { AzureCommunicationTokenCredential } from "@azure/communication-common";
import type { Call } from "@azure/communication-calling";
import type { Room } from "@/types/room";
import { getToken, joinRoom, leaveRoom } from "@/lib/calls/rooms";
import { createLocalVideoStream } from "@/lib/calls/stream";
import { BACKEND_URL } from "@/config";
import type { VideoContainerId } from "../types";

interface UseVideoCallOptions {
  videoContainerId: VideoContainerId;
}

/**
 * Custom hook to manage video call state and operations
 */
export function useVideoCall({ videoContainerId }: UseVideoCallOptions) {
  const [call, setCall] = useState<Call | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const handleJoin = useCallback(
    async (room: Room, userDisplayName: string) => {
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
        const { displayLocalVideoStream, removeLocalVideoStream, subscribeToRemoteParticipant } =
          await import("../utils/videoStreamRenderer");

        const callClient = new CallClient();
        const tokenCredential = new AzureCommunicationTokenCredential(token.token);

        // Create call agent with display name
        const callAgent = await callClient.createCallAgent(tokenCredential, {
          displayName: userDisplayName,
        });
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
          await displayLocalVideoStream(stream, videoContainerId, userDisplayName);
        });

        newCall.on("stateChanged", async () => {
          console.log("Call state changed:", newCall.state);
          const { clearVideoContainer } = await import("../utils/videoStreamRenderer");
          if (newCall.state === "Disconnected") {
            // Clean up when call is disconnected
            const currentRoomId = room.id;
            const currentIdentity = token.identity;
            if (currentRoomId && currentIdentity) {
              try {
                await leaveRoom(currentRoomId, currentIdentity);
              } catch (error) {
                console.error("Error leaving room on disconnect:", error);
              }
            }
            // Clear video container and reset state
            clearVideoContainer(videoContainerId);
            setCall(null);
          }
        });

        // Handle local video stream updates
        newCall.on("localVideoStreamsUpdated", (e) => {
          e.added.forEach(async (lvs) => {
            await displayLocalVideoStream(lvs, videoContainerId, userDisplayName);
          });
          e.removed.forEach((lvs) => {
            removeLocalVideoStream(lvs);
          });
        });

        // Subscribe to existing remote participants
        newCall.remoteParticipants.forEach((remoteParticipant) => {
          subscribeToRemoteParticipant(remoteParticipant, videoContainerId);
        });

        // Handle remote participant updates
        newCall.on("remoteParticipantsUpdated", (e) => {
          e.added.forEach((remoteParticipant) => {
            subscribeToRemoteParticipant(remoteParticipant, videoContainerId);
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
    [videoContainerId]
  );

  const clearError = useCallback(() => {
    setJoinError(null);
  }, []);

  const handleHangUp = useCallback(async () => {
    if (call) {
      const { clearVideoContainer } = await import("../utils/videoStreamRenderer");
      try {
        // Hang up the call - this will trigger the stateChanged event
        call.hangUp();
        // Clear video container immediately for better UX
        clearVideoContainer(videoContainerId);
        // Reset call state immediately so UI updates right away
        // The stateChanged handler will handle leaveRoom and final cleanup
        setCall(null);
      } catch (error) {
        console.error("Error hanging up:", error);
        // Still reset state and clear container even if there's an error
        setCall(null);
        clearVideoContainer(videoContainerId);
      }
    }
  }, [call, videoContainerId]);

  return {
    call,
    isJoining,
    joinError,
    handleJoin,
    handleHangUp,
    clearError,
  };
}
