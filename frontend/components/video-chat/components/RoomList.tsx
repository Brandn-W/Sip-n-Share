import type { Room } from "@/types/room";
import { RoomCard } from "../room-card";

interface RoomListProps {
  rooms: Room[];
  onJoinRoom: (room: Room, displayName: string) => void;
  disabled?: boolean;
}

/**
 * Displays a grid of available rooms
 */
export function RoomList({ rooms, onJoinRoom, disabled = false }: RoomListProps) {
  if (rooms.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-muted-foreground">No rooms available</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} onJoin={onJoinRoom} disabled={disabled} />
      ))}
    </div>
  );
}
