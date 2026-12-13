import { apiFetch } from "@/lib/apiFetch";
import { postImportFile } from "@/services/Admin/importFileHelper";
import type {
  JadwalUjianItem,
  JadwalUjianPayload,
  JadwalUjianRawItem,
} from "@/types/Admin/jadwalUjian";

export async function fetchJadwalUjian(): Promise<JadwalUjianItem[]> {
  const response = await apiFetch("/api/admin/exam-schedule", {
    method: "GET",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil data jadwal ujian",
    );
  }

  if (!Array.isArray(data)) {
    return [];
  }

  return (data as JadwalUjianRawItem[]).map((item) => ({
    id_jadwalUjian: item.id_jadwalUjian,
    kode_mk: item.matakuliah?.kode_mk || item.kode_mk || "-",
    nama_mk: item.matakuliah?.nama_mk || "-",
    id_ruangan: item.ruangan?.id_ruangan ?? item.id_ruangan ?? 0,
    nama_ruangan: item.ruangan?.nama_ruangan || "-",
    tanggal: (item.tanggal || "").slice(0, 10),
    jam_mulai: (item.jam_mulai || "").slice(0, 5),
    jam_selesai: (item.jam_selesai || "").slice(0, 5),
    nidnDosenPengawas: (item.nidnDosenPengawas || "").trim(),
  }));
}

export async function addJadwalUjian(
  payload: JadwalUjianPayload,
): Promise<void> {
  const response = await apiFetch("/api/admin/exam-schedule", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || "Gagal menambahkan jadwal ujian",
    );
  }
}

export async function updateJadwalUjian(
  examId: number,
  payload: JadwalUjianPayload,
): Promise<void> {
  const response = await apiFetch(`/api/admin/exam-schedule/${examId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || "Gagal memperbarui jadwal ujian",
    );
  }
}

export async function deleteJadwalUjian(examId: number): Promise<void> {
  const response = await apiFetch(
    `/api/admin/exam-schedule?examId=${encodeURIComponent(examId)}`,
    {
      method: "DELETE",
    },
  );

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || "Gagal menghapus jadwal ujian",
    );
  }
}

export async function importJadwalUjianFile(file: File): Promise<void> {
  await postImportFile("/api/admin/exam-schedule/import-file", file);
}
