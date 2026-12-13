import { apiFetch } from "@/lib/apiFetch";

export interface RoomOption {
  id_ruangan: number;
  nama_ruangan: string;
}

export async function fetchRooms(): Promise<RoomOption[]> {
  const response = await apiFetch("/api/admin/rooms", {
    method: "GET",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil data ruangan",
    );
  }

  if (!Array.isArray(data)) {
    return [];
  }

  return data as RoomOption[];
}
