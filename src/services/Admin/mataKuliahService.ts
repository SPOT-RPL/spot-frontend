import { apiFetch } from "@/lib/apiFetch";
import type {
  AddMataKuliahPayload,
  AddMataKuliahResponse,
  MataKuliahRawItem,
  MataKuliahResponse,
  UpdateMataKuliahPayload,
} from "@/types/Admin/matakuliah";

export async function fetchMataKuliah(): Promise<MataKuliahResponse[]> {
  const response = await apiFetch("/api/admin/courses", {
    method: "GET",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || "Gagal mengambil data");
  }

  if (!Array.isArray(data)) {
    return [];
  }

  return (data as MataKuliahRawItem[]).flatMap<MataKuliahResponse>((course) => {
    if (!course.kelas || course.kelas.length === 0) {
      return [
        {
          id: course.kode_mk,
          kode_mk: course.kode_mk,
          nama_mk: course.nama_mk,
          nama_kelas: "-",
          nidn: "",
          nama_dosen: "-",
          jadwalList: [],
        },
      ];
    }

    return course.kelas.map((kelas) => ({
      id: `${course.kode_mk}-${kelas.id_kelas}`,
      id_kelas: kelas.id_kelas,
      kode_mk: course.kode_mk,
      nama_mk: course.nama_mk,
      nama_kelas: kelas.nama_kelas,
      nidn: (kelas.nidn || kelas.dosen?.nidn || "").trim(),
      nama_dosen: kelas.dosen?.pengguna?.nama_lengkap || "-",
      jadwalList: (kelas.jadwalKuliah || []).map((jadwal) => ({
        hari: jadwal.hari || "",
        jam_mulai: (jadwal.jam_mulai || "").slice(0, 5),
        jam_akhir: (jadwal.jam_akhir || "").slice(0, 5),
        id_ruangan: jadwal.id_ruangan ?? jadwal.ruangan?.id_ruangan,
        nama_ruangan: jadwal.ruangan?.nama_ruangan || "",
      })),
    }));
  });
}

export async function addMataKuliah(
  payload: AddMataKuliahPayload,
): Promise<AddMataKuliahResponse> {
  const response = await apiFetch("/api/admin/courses", {
    method: "POST",
    body: JSON.stringify({
      code: payload.kode_mk,
      name: payload.nama_mk,
      className: payload.nama_kelas,
      nidn: payload.nidn,
      roomId: Number(payload.id_ruangan),
      day: [payload.hari],
      startTime: [payload.jam_mulai],
      endTime: [payload.jam_akhir],
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal menambahkan mata kuliah",
    );
  }

  return data;
}

export async function importMataKuliahFile(file: File): Promise<void> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiFetch("/api/admin/courses/import-file", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || data?.error || `HTTP ${response.status}`);
  }
}

export async function updateMataKuliah(
  payload: UpdateMataKuliahPayload,
): Promise<void> {
  const response = await apiFetch("/api/admin/courses", {
    method: "PUT",
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || "Gagal memperbarui mata kuliah",
    );
  }
}

export async function deleteMataKuliah(kodeMk: string): Promise<void> {
  const response = await apiFetch(
    `/api/admin/courses?kode_mk=${encodeURIComponent(kodeMk.trim())}`,
    {
      method: "DELETE",
    },
  );

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || "Gagal menghapus mata kuliah",
    );
  }
}
