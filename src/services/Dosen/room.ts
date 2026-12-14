import { apiFetch } from "@/lib/apiFetch";
import type { RuanganResponse } from "@/types/Dosen/dosen";

export async function fetchRooms(): Promise<RuanganResponse[]> {
  const response = await apiFetch("/api/rooms", {
    method: "GET",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || "Gagal mengambil ruangan");
  }

  return data as RuanganResponse[];
}
