import { apiFetch } from "@/lib/apiFetch";
import type { CreateProjectRequest, KelasAjarDosenResponse } from "@/types/Dosen/dosen";

export async function fetchKelasAjarDosen(): Promise<KelasAjarDosenResponse[]> {
  const response = await apiFetch("/api/lecturer/courses", {
    method: "GET",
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
  const response = await apiFetch("/api/projects", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Gagal menyimpan tugas besar");
  }
}