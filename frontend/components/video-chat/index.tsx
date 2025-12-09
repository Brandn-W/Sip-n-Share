"use client";

import type { VideoContainerId } from "./types";
import { useRooms, useVideoCall } from "./hooks";
import { LoadingSpinner, ErrorMessage, RoomList, VideoContainer } from "./components";

const LOCAL_VIDEO_CONTAINER_ID: VideoContainerId = "local-video-container";
const REMOTE_VIDEO_CONTAINER_ID: VideoContainerId = "remote-video-container";

/**
 * Main component for live video chat functionality
 * Handles room listing, joining, and video streaming
 */
export function LiveChat() {
  // Fetch available rooms
  const { rooms, error: roomsError, isLoading, refetch } = useRooms();

  // Manage video call state
  const { call, isJoining, joinError, handleJoin, clearError } = useVideoCall({
    localVideoContainerId: LOCAL_VIDEO_CONTAINER_ID,
    remoteVideoContainerId: REMOTE_VIDEO_CONTAINER_ID,
  });

  // Loading state
  if (isLoading) {
    return <LoadingSpinner message="Loading rooms..." />;
  }

  // Error state
  if (roomsError) {
    const errorMessage = roomsError instanceof Error ? roomsError.message : "Failed to load rooms";
    return <ErrorMessage message={errorMessage} onRetry={refetch} />;
  }

  return (
    <div className="space-y-4">
      {/* Join error message */}
      {joinError && <ErrorMessage message={joinError} onDismiss={clearError} />}

      {/* Room selection (hidden when in call) */}
      {!call && <RoomList rooms={rooms} onJoinRoom={handleJoin} disabled={isJoining} />}

      {/* Video containers (shown when in call) */}
      {call && (
        <div className="grid gap-4 md:grid-cols-2">
          <VideoContainer containerId={LOCAL_VIDEO_CONTAINER_ID} label="Your Video" />
          <VideoContainer containerId={REMOTE_VIDEO_CONTAINER_ID} label="Remote Participants" />
        </div>
      )}
    </div>
  );
}
