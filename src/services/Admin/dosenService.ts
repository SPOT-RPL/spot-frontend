import { apiFetch } from "@/lib/apiFetch";
import type {
  AddDosenPayload,
  AddDosenResponse,
  DosenRawItem,
  DosenResponse,
} from "@/types/Admin/dosen";

export async function fetchDosen(): Promise<DosenResponse[]> {
  const response = await apiFetch("/api/admin/lecturer", {
    method: "GET",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || "Gagal mengambil data");
  }

  if (Array.isArray(data)) {
    return data.map((item: DosenRawItem, index: number) => {
      if (item.pengguna) {
        return {
          id: item.nidn || item.pengguna.email || index,
          npm: item.nidn || "",
          nama_lengkap: item.pengguna.nama_lengkap || "",
          email: item.pengguna.email || "",
          timeStamp: item.pengguna.timeStamp || "",
          status: item.pengguna.status || "Aktif",
          pengguna: item.pengguna,
        };
      }

      return {
        id: item.nidn || item.pengguna.email || index,
        npm: item.nidn || "",
        nama_lengkap: item.nama_lengkap || "",
        email: item.email || "",
        timeStamp: item.timeStamp || "",
        status: item.status || "Aktif",
      };
    });
  }

  return [];
}

export async function addDosen(
  payload: AddDosenPayload,
): Promise<AddDosenResponse> {
  const response = await apiFetch("/api/admin/lecturer", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || "Gagal menambahkan dosen");
  }

  return data;
}

export async function importDosenFile(file: File): Promise<void> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiFetch("/api/admin/lecturer/import-file", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || data?.error || `HTTP ${response.status}`);
  }
}
