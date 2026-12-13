import { getCookie } from "@/lib/cookies";
import type { CardJadwal } from "@/types/cardJadwal.types";
import type {
  DashboardDosenResponse,
  DosenPengawasPenggantiOption,
  GantiDosenPengawasResponse,
  LecturerPresentationScheduleResponse,
  ProjectGroupResponse,
  PresentasiTerjadwalDosen,
} from "@/types/Dosen/dosen";

import type {
  JadwalMatkulResponse,
  SubmitPengajuanGantiPengawas,
  JadwalUjianResponse,
} from "@/types/Dosen/jadwalMengajar";
import { fetchTugasBesarDosen } from "@/services/Dosen/projects";

export async function fetchDashboardDosen() {
  const token = getCookie("accessToken");

  const response = await fetch("/api/lecturer/dashboard", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil data dashboard dosen",
    );
  }

  const dashboardData = data as DashboardDosenResponse;
  return {
    nama_lengkap: dashboardData.nama_lengkap,
    statistics: dashboardData.statistics,
    presentation: dashboardData.presentation.map((jadwal) => ({
      id: jadwal.id_jadwal,
      title: jadwal.kelompok.tugasBesar.kelas.matakuliah.nama_mk,
      date: jadwal.tanggal,
      startTime: jadwal.jam_mulai,
      endTime: jadwal.jam_selesai,
      group: `Kelompok ${jadwal.kelompok.id_kelompok}`,
    })),
    activities: dashboardData.activities.map((aktivitas) => ({
      id: aktivitas.id_aktivitas,
      title: aktivitas.jenis_aktivitas,
      detail: aktivitas.detail,
      datetime: aktivitas.waktu,
      nama_lengkap: aktivitas.pengguna.nama_lengkap,
      email: aktivitas.pengguna.email,
    })),
  };
}

export async function fetchPresentasiTerjadwalDosen(): Promise<PresentasiTerjadwalDosen[]> {
  const token = getCookie("accessToken");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const [response, projects] = await Promise.all([
    fetch("/api/lecturer/presentation-schedule", {
      method: "GET",
      headers,
    }),
    fetchTugasBesarDosen(),
  ]);

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil jadwal presentasi",
    );
  }

  const groupsByProject = await Promise.all(
    projects.map(async (project) => {
      const groupsResponse = await fetch(
        `/api/projects/${project.id}/groups`,
        { method: "GET", headers },
      );
      const groupsData = await groupsResponse.json();

      if (!groupsResponse.ok) {
        throw new Error(
          groupsData.message ||
            groupsData.error ||
            `Gagal mengambil kelompok untuk ${project.title}`,
        );
      }

      return [...(groupsData as ProjectGroupResponse[])].sort(
        (a, b) => a.id_kelompok - b.id_kelompok,
      );
    }),
  );

  const nomorKelompokById = new Map<number, number>();
  groupsByProject.forEach((groups) => {
    groups.forEach((group, index) => {
      nomorKelompokById.set(group.id_kelompok, index + 1);
    });
  });

  return (data as LecturerPresentationScheduleResponse[])
    .map((jadwal) => ({
      id: jadwal.id_jadwal,
      title: jadwal.kelompok.tugasBesar.kelas.matakuliah.nama_mk,
      date: jadwal.tanggal,
      startTime: jadwal.jam_mulai,
      endTime: jadwal.jam_selesai,
      group: `Kelompok ${nomorKelompokById.get(jadwal.id_kelompok) ?? jadwal.id_kelompok}`,
      room: jadwal.ruangan.nama_ruangan,
    }))
    .sort((a, b) =>
      `${a.date.slice(0, 10)} ${a.startTime}`.localeCompare(
        `${b.date.slice(0, 10)} ${b.startTime}`,
      ),
    );
}

export async function fetchJadwal(): Promise<CardJadwal[]> {
  const token = getCookie("accessToken");

  const response = await fetch("/api/lecturer/teaching-schedule", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil jadwal mengajar",
    );
  }

  return data.map((item: JadwalMatkulResponse) => ({
    id: item.id_jadwalKuliah,
    title: `${item.kelas.matakuliah.nama_mk} (${item.kelas.nama_kelas})`,
    kelas: { nama_kelas: item.kelas.nama_kelas },
    participant: item.kelas.dosen.pengguna.nama_lengkap,
    day: item.hari,
    startTime: item.jam_mulai,
    endTime: item.jam_akhir,
    location: item.ruangan.nama_ruangan,
  }));
}

export async function fetchJadwalUjian(): Promise<JadwalUjianResponse[]> {
  const token = getCookie("accessToken");

  const response = await fetch("/api/lecturer/exam-schedule", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil jadwal ujian",
    );
  }

  return data as JadwalUjianResponse[];
}

export async function fetchReplacementLecturers(): Promise<DosenPengawasPenggantiOption[]> {
  const token = getCookie("accessToken");

  const response = await fetch("/api/lecturer/", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil daftar dosen",
    );
  }

  return (data as GantiDosenPengawasResponse[]).map((lecturer) => ({
    nidn: lecturer.nidn.trim(),
    nama_lengkap: lecturer.pengguna.nama_lengkap,
  }));
}

export async function submitExamSupervisorRequest(
  payload: SubmitPengajuanGantiPengawas,
): Promise<void> {
  const token = getCookie("accessToken");

  const response = await fetch("/api/lecturer/exam-schedule", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengirim pengajuan pengawas",
    );
  }
}
