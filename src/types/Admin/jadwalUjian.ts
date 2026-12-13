export interface JadwalUjianRawItem {
  id_jadwalUjian: number;
  kode_mk: string;
  id_ruangan: number;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  nidnDosenPengawas: string;
  matakuliah?: {
    kode_mk?: string;
    nama_mk?: string;
  };
  ruangan?: {
    id_ruangan?: number;
    nama_ruangan?: string;
  };
}

export interface JadwalUjianItem {
  id_jadwalUjian: number;
  kode_mk: string;
  nama_mk: string;
  id_ruangan: number;
  nama_ruangan: string;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  nidnDosenPengawas: string;
}

export interface JadwalUjianPayload {
  kode_mk: string;
  id_ruangan: number;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  nidnDosenPengawas: string;
}
