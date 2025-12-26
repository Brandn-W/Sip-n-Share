"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Room } from "@/types/room";
import { Video, Eye } from "lucide-react";
import { MouseEvent } from "react";
import { JoinRoomDialog } from "./components/JoinRoomDialog";

interface RoomCardProps {
  room: Room;
  onJoin?: (room: Room, displayName: string) => void;
  disabled?: boolean;
}

export function RoomCard({ room, onJoin, disabled }: RoomCardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleJoinClick = (e: MouseEvent) => {
    e.stopPropagation();
    if (!disabled) {
      setDialogOpen(true);
    }
  };

  const handleJoin = (room: Room, displayName: string) => {
    onJoin?.(room, displayName);
  };

  return (
    <>
      <Card
        className="cursor-pointer transition-all duration-200 hover:shadow-md"
        onClick={handleJoinClick}
      >
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg">Room {room.id.substring(0, 8)}...</CardTitle>
            </div>
            <div className="flex items-center gap-1 text-red-500">
              <Eye className="h-4 w-4" />
              <span className="text-sm font-medium">{room.participant_count}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="pt-2">
            <Button onClick={handleJoinClick} className="w-full" size="sm" disabled={disabled}>
              <Video className="h-4 w-4" />
              Join Room
            </Button>
          </div>
        </CardContent>
      </Card>
      <JoinRoomDialog
        room={room}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onJoin={handleJoin}
        disabled={disabled}
      />
    </>
  );
}
