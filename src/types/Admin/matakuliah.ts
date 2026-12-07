export type HariType = "Senin" | "Selasa" | "Rabu" | "Kamis" | "Jumat";

export interface JadwalKuliahRaw {
  id_jadwalKuliah?: number;
  hari?: string;
  jam_mulai?: string;
  jam_akhir?: string;
  ruangan?: {
    id_ruangan?: number;
    nama_ruangan?: string;
  };
}

export interface KelasRaw {
  id_kelas: number;
  nama_kelas: string;
  nidn?: string;
  dosen?: {
    nidn?: string;
    pengguna?: {
      nama_lengkap?: string;
    };
  };
  jadwalKuliah?: JadwalKuliahRaw[];
}

export interface MataKuliahRawItem {
  kode_mk: string;
  nama_mk: string;
  kelas?: KelasRaw[];
}

export interface MataKuliahSchedule {
  hari: string;
  jam_mulai: string;
  jam_akhir: string;
}

export interface MataKuliahResponse {
  id: string;
  kode_mk: string;
  nama_mk: string;
  nama_kelas: string;
  nidn: string;
  nama_dosen: string;
  jadwalList: MataKuliahSchedule[];
}

export interface AddMataKuliahPayload {
  kode_mk: string;
  nama_mk: string;
  nama_kelas: string;
  nidn: string;
  id_ruangan: string;
  hari: HariType;
  jam_mulai: string;
  jam_akhir: string;
}

export interface AddMataKuliahResponse {
  kode_mk: string;
  nama_mk: string;
}
