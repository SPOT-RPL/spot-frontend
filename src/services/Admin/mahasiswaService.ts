import { getCookie } from "@/lib/cookies";
import type {
  AddMahasiswaPayload,
  AddMahasiswaResponse,
  MahasiswaRawItem,
  MahasiswaResponse,
} from "@/types/Admin/mahasiswa";

export async function fetchMahasiswa(): Promise<MahasiswaResponse[]> {
  const token = getCookie("accessToken");

  const response = await fetch("/api/admin/student", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || "Gagal mengambil data");
  }

  if (Array.isArray(data)) {
    return data.map((item: MahasiswaRawItem, index: number) => {
      if (item.pengguna) {
        return {
          id: item.npm || item.pengguna.email || index,
          npm: item.npm || "",
          nama_lengkap: item.pengguna.nama_lengkap || "",
          email: item.pengguna.email || "",
          timeStamp: item.pengguna.timeStamp || "",
          status: item.pengguna.status || "Aktif",
          pengguna: item.pengguna,
        };
      }

      return {
        id: item.id || item.npm || item.email || index,
        npm: item.npm || "",
        nama_lengkap: item.nama_lengkap || "",
        email: item.email || "",
        timeStamp: item.timeStamp || "",
        status: item.status || "Aktif",
      };
    });
  }

  return [];
}

export async function addMahasiswa(
  payload: AddMahasiswaPayload,
): Promise<AddMahasiswaResponse> {
  const token = getCookie("accessToken");

  const response = await fetch("/api/admin/student", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      npm: payload.npm,
      email: payload.email,
      fullName: payload.nama_lengkap,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal menambahkan mahasiswa",
    );
  }

  return data;
}

export async function importMahasiswaFIle(file: File): Promise<void> {
  const token = getCookie("accessToken");
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/admin/student/import-file", {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || data?.error || `HTTP ${response.status}`);
  }
}
