import { apiFetch } from "@/lib/apiFetch";
import type {
  AddMahasiswaPayload,
  AddMahasiswaResponse,
  MahasiswaDetailResponse,
  MahasiswaRawItem,
  MahasiswaResponse,
  UpdateMahasiswaPayload,
} from "@/types/Admin/mahasiswa";

export async function fetchMahasiswa(): Promise<MahasiswaResponse[]> {
  const response = await apiFetch("/api/admin/student", {
    method: "GET",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || "Gagal mengambil data");
  }

  if (Array.isArray(data)) {
    return data.map((item: MahasiswaRawItem, index: number) => {
      if (item.pengguna) {
        return {
          id: item.npm?.trim() || item.pengguna.email || index,
          npm: item.npm?.trim() || "",
          nama_lengkap: item.pengguna.nama_lengkap || "",
          email: item.pengguna.email || "",
          timeStamp: item.pengguna.timestamp || "",
          status: item.pengguna.status || "Aktif",
          pengguna: item.pengguna,
        };
      }

      return {
        id: item.id || item.npm?.trim() || item.email || index,
        npm: item.npm?.trim() || "",
        nama_lengkap: item.nama_lengkap || "",
        email: item.email || "",
        timeStamp: item.timestamp || "",
        status: item.status || "Aktif",
      };
    });
  }

  return [];
}

export async function addMahasiswa(
  payload: AddMahasiswaPayload,
): Promise<AddMahasiswaResponse> {
  const response = await apiFetch("/api/admin/student", {
    method: "POST",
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
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiFetch("/api/admin/student/import-file", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || data?.error || `HTTP ${response.status}`);
  }

  const disposition = response.headers.get("Content-Disposition");
  let filename = "student-accounts.xlsx";
  if (disposition && disposition.includes("filename=")) {
    filename = disposition.split("filename=")[1].replace(/['"]/g, "").trim();
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();

  a.remove();
  window.URL.revokeObjectURL(url);
}

export async function fetchMahasiswaDetail(
  npm: string,
): Promise<MahasiswaDetailResponse> {
  const response = await apiFetch(
    `/api/admin/student/${encodeURIComponent(npm.trim())}`,
    {
      method: "GET",
    },
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil detail mahasiswa",
    );
  }

  return {
    ...data,
    npm: typeof data.npm === "string" ? data.npm.trim() : "",
  };
}

export async function updateMahasiswa(
  npmLama: string,
  payload: UpdateMahasiswaPayload,
): Promise<void> {
  const response = await apiFetch(
    `/api/admin/student/${encodeURIComponent(npmLama.trim())}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || "Gagal memperbarui data mahasiswa",
    );
  }
}

export async function deleteMahasiswa(npm: string): Promise<void> {
  const response = await apiFetch(
    `/api/admin/student?npm=${encodeURIComponent(npm.trim())}`,
    {
      method: "DELETE",
    },
  );

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || "Gagal menghapus akun mahasiswa",
    );
  }
}
