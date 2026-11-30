import { getCookie } from "@/lib/cookies";
import { type StatisticResponse } from "@/types/Admin/statistics";

export async function fetchStatistics(): Promise<StatisticResponse> {
  const token = getCookie("accessToken");

  const response = await fetch("/api/admin/statistics", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || "Gagal mengambil data!");
  }

  return data;
}
