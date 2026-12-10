import { getCookie } from "@/lib/cookies";
import type {
  TugasBesarDosenCard,
  TugasBesarDosenResponse,
} from "@/types/Dosen/dosen";

function formatTanggal(tanggal: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(tanggal));
}

export async function fetchTugasBesarDosen(): Promise<TugasBesarDosenCard[]> {
  const token = getCookie("accessToken");

  const response = await fetch("/api/lecturer/projects", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil data tugas besar",
    );
  }

  return (data as TugasBesarDosenResponse[]).map((project) => ({
    id: project.id_tubes,
    title: `${project.kelas.matakuliah.nama_mk} - Kelas ${project.kelas.nama_kelas}`,
    status:
      project.statusPendaftaran === "Penjadwalan" ||
      project.statusPendaftaran === "Presentasi"
        ? "Terjadwal"
        : project.statusPendaftaran,
    description: project.deskripsi,
    registration: `${formatTanggal(project.pendaftaran_mulai)} - ${formatTanggal(project.pendaftaran_akhir)}`,
    groups: project.jumlah_kel,
    students: project.jumlah_mahasiswa,
  }));
}
