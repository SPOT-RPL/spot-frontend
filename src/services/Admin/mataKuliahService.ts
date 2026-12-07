import { apiFetch } from "@/lib/apiFetch";
import type {
  AddMataKuliahPayload,
  AddMataKuliahResponse,
  MataKuliahRawItem,
  MataKuliahResponse,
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

  return (data as MataKuliahRawItem[]).flatMap((course) => {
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
      kode_mk: course.kode_mk,
      nama_mk: course.nama_mk,
      nama_kelas: kelas.nama_kelas,
      nidn: (kelas.nidn || kelas.dosen?.nidn || "").trim(),
      nama_dosen: kelas.dosen?.pengguna?.nama_lengkap || "-",
      jadwalList: (kelas.jadwalKuliah || []).map((jadwal) => ({
        hari: jadwal.hari || "",
        jam_mulai: jadwal.jam_mulai || "",
        jam_akhir: jadwal.jam_akhir || "",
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
      kode_mk: payload.kode_mk,
      nama_mk: payload.nama_mk,
      nama_kelas: payload.nama_kelas,
      nidn: payload.nidn,
      id_ruangan: Number(payload.id_ruangan),
      hari: [payload.hari],
      waktu_mulai: [payload.jam_mulai],
      waktu_akhir: [payload.jam_akhir],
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
