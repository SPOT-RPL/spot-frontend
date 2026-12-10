import { getCookie } from "@/lib/cookies";
import type { CreateProjectRequest, KelasAjarDosenResponse } from "@/types/Dosen/dosen";

export async function fetchKelasAjarDosen(): Promise<KelasAjarDosenResponse[]> {
  const token = getCookie("accessToken");

  const response = await fetch("/api/lecturer/courses", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil data daftar mata kuliah",
    );
  }

  return data as KelasAjarDosenResponse[];
}

export async function createProject(payload: CreateProjectRequest): Promise<void> {
  const token = getCookie("accessToken");

  const response = await fetch("/api/projects", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Gagal menyimpan tugas besar");
  }
}