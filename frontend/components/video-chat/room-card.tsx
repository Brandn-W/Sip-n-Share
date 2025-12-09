"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Room } from "@/types/room";
import { Video } from "lucide-react";
import { MouseEvent } from "react";

interface RoomCardProps {
  room: Room;
  onJoin?: (room: Room) => void;
  disabled?: boolean;
}

export function RoomCard({ room, onJoin, disabled }: RoomCardProps) {
  const handleJoin = (e: MouseEvent) => {
    e.stopPropagation();
    if (!disabled) {
      onJoin?.(room);
    }
  };

  return (
    <Card
      className="cursor-pointer transition-all duration-200 hover:shadow-md"
      onClick={handleJoin}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">Room {room.id.substring(0, 8)}...</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="pt-2">
          <Button onClick={handleJoin} className="w-full" size="sm" disabled={disabled}>
            <Video className="h-4 w-4" />
            Join Room
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
