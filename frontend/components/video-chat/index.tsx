"use client";

import type { VideoContainerId } from "./types";
import { useRooms, useVideoCall } from "./hooks";
import {
  LoadingSpinner,
  ErrorMessage,
  RoomList,
  VideoContainer,
  CreateRoomDialog,
} from "./components";
import { createRoom as createRoomAPI } from "@/lib/calls/rooms";
import { When } from "../conditional/when";
import { Button } from "@/components/ui/button";
import { PhoneOff } from "lucide-react";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const VIDEO_CONTAINER_ID: VideoContainerId = "video-container";

export function LiveChat() {
  const { rooms, error: roomsError, isLoading, refetch } = useRooms();

  const { call, isJoining, joinError, handleJoin, handleHangUp, clearError } = useVideoCall({
    videoContainerId: VIDEO_CONTAINER_ID,
  });

  const pathname = usePathname();
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      handleHangUp();
      prevPathRef.current = pathname;
    }

    return () => {
      handleHangUp();
    };
  }, [pathname, handleHangUp]);

  const handleCreateRoom = async (validFrom?: string, validUntil?: string) => {
    try {
      await createRoomAPI(validFrom, validUntil);
      await refetch();
    } catch (error) {
      console.error("Error creating room:", error);
      throw error;
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading rooms..." />;
  }

  if (roomsError) {
    const errorMessage = roomsError instanceof Error ? roomsError.message : "Failed to load rooms";
    return <ErrorMessage message={errorMessage} onRetry={refetch} />;
  }

  return (
    <div className="space-y-4">
      {joinError && <ErrorMessage message={joinError} onDismiss={clearError} />}

      <When condition={!call}>
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Available Rooms</h2>
          <CreateRoomDialog onCreateRoom={handleCreateRoom} disabled={isLoading} />
        </div>
        <RoomList
          rooms={rooms}
          onJoinRoom={(room, displayName) => handleJoin(room, displayName)}
          disabled={isJoining}
        />
      </When>

      <When condition={!!call}>
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={handleHangUp} variant="destructive" size="lg" className="gap-2">
              <PhoneOff className="h-4 w-4" />
              Hang Up
            </Button>
          </div>
          <VideoContainer containerId={VIDEO_CONTAINER_ID} label="Participants" />
        </div>
      </When>
    </div>
  );
}
