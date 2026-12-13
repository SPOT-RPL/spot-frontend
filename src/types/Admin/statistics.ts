import { type LucideIcon } from "lucide-react";

export interface StatisticResponse {
  jumlahDosen: number;
  jumlahMahasiswa: number;
  jumlahPresentasi: number;
  jumlahTugasBesar: number;
}

export type StatusTugasBesar =
  | "Pendaftaran"
  | "Penjadwalan"
  | "Presentasi"
  | "Selesai";

export type StatusPendaftaran = "Terbuka" | "Tertutup";

export interface AdminActivityItem {
  id_aktivitas: number;
  jenis_aktivitas: string;
  waktu: string;
  detail: string;
  pengguna: {
    nama_lengkap: string;
    email?: string;
    role?: string;
  } | null;
}

export interface AdminPresentationScheduleItem {
  id_jadwal?: number;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  ruangan?: {
    nama_ruangan: string;
  } | null;
  kelompok: {
    id_kelompok?: number;
    tugasBesar: {
      id_tubes?: number;
      status_pendaftaran: StatusPendaftaran;
      status_tugas_besar: StatusTugasBesar;
      kelas: {
        nama_kelas: string;
        matakuliah: {
          kode_mk?: string;
          nama_mk: string;
        };
        dosen: {
          pengguna: {
            nama_lengkap: string;
          };
        };
      };
    };
  };
}

export interface CardItemConfig {
  key: keyof StatisticResponse;
  title: string;
  unit: string;
  path: string;
  icon: LucideIcon;
}
