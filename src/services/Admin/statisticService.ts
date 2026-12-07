import { apiFetch } from "@/lib/apiFetch";
import { type StatisticResponse } from "@/types/Admin/statistics";

export async function fetchStatistics(): Promise<StatisticResponse> {
  const response = await apiFetch("/api/admin/statistics", {
    method: "GET",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || "Gagal mengambil data!");
  }

  return data;
}
