import useSWR from "swr";
import type { Room } from "@/types/room";
import { fetchRooms } from "@/lib/calls/rooms";
import { BACKEND_URL } from "@/config";

/**
 * Custom hook to fetch and manage rooms data
 */
export function useRooms() {
  const {
    data: rooms,
    error,
    isLoading,
    mutate,
  } = useSWR<Room[]>(`${BACKEND_URL}/list-rooms`, fetchRooms, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
  });

  return {
    rooms: rooms || [],
    error,
    isLoading,
    refetch: mutate,
  };
}
