import { BACKEND_URL } from "@/config";
import type { Room } from "@/types/room";

export async function fetchRooms(url: string): Promise<Room[]> {
  const response = await fetch(url);
  const rooms = await response.json();
  console.log("[fetchRooms] Rooms:", rooms);

  if (!response.ok) {
    throw new Error(`Failed to fetch rooms: ${response.statusText}`);
  }

  return rooms;
}

type TokenResponse = {
  identity: string;
  token: string;
  expires_on: string;
};

export async function getToken(url: string): Promise<TokenResponse> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to get token: ${response.statusText}`);
  }

  return (await response.json()) as TokenResponse;
}

export async function joinRoom(
  roomId: string,
  userId: string,
  role: string = "Presenter"
): Promise<void> {
  const response = await fetch(`${BACKEND_URL}/join-room`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ room_id: roomId, user_id: userId, role }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `Failed to join room: ${response.statusText}`);
  }
}
