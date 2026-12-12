import { getCookie } from "@/lib/cookies";
import type { RuanganResponse } from "@/types/Dosen/dosen";

export async function fetchRooms(): Promise<RuanganResponse[]> {
  const token = getCookie("accessToken");
  const response = await fetch("/api/rooms", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || "Gagal mengambil ruangan");
  }

  return data as RuanganResponse[];
}
