import { getCookie } from "@/lib/cookies";
import type { CardJadwal } from "@/types/cardJadwal.types";
import type { JadwalMatkulResponse, JadwalUjianApiResponse, JadwalUjianResponse } from "@/types/Dosen/jadwalMengajar";

function formatTime(value: string): string {
  return new Date(value).toISOString().slice(11, 16);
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

  return data.map(
    (item: JadwalMatkulResponse) => ({
      id: item.id_jadwalKuliah,
      title: `${item.kelas.matakuliah.nama_mk} (${item.kelas.nama_kelas})`,
      kelas: { nama_kelas: item.kelas.nama_kelas },
      participant: item.kelas.dosen.pengguna.nama_lengkap,
      day: item.hari,
      startTime: formatTime(item.jam_mulai),
      endTime: formatTime(item.jam_akhir),
      location: item.ruangan.nama_ruangan,
    }),
  );
}

export async function fetchJadwalUjian(): Promise<JadwalUjianApiResponse>{
  const token = getCookie("accessToken");

  const response = await fetch("/api/lecturer/exam-schedule",{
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

  return data as JadwalUjianApiResponse;
}
