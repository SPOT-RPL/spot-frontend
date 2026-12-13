import { apiFetch } from "@/lib/apiFetch";
import type {
  AdminActivityItem,
  AdminPresentationScheduleItem,
  StatisticResponse,
} from "@/types/Admin/statistics";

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

export async function fetchLatestActivity(): Promise<AdminActivityItem[]> {
  const response = await apiFetch("/api/admin/latest-activity", {
    method: "GET",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil aktivitas terbaru!",
    );
  }

  return Array.isArray(data) ? data : [];
}

export async function fetchAllUserActivities(): Promise<AdminActivityItem[]> {
  const response = await apiFetch("/api/admin/user-activity", {
    method: "GET",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil log aktivitas!",
    );
  }

  return Array.isArray(data) ? data : [];
}

export async function fetchPresentationSchedules(
  all = false,
): Promise<AdminPresentationScheduleItem[]> {
  const path = all
    ? "/api/admin/presentation-schedule?all=true"
    : "/api/admin/presentation-schedule";
  const response = await apiFetch(path, {
    method: "GET",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil jadwal presentasi!",
    );
  }

  return Array.isArray(data) ? data : [];
}
