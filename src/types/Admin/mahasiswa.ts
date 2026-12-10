import type { AdminUserAccount, PenggunaAccount } from "./account";

export type MahasiswaPengguna = PenggunaAccount;

export type StatusPenggunaValue = "Aktif" | "TidakAktif";

export interface MahasiswaResponse extends AdminUserAccount {
  npm?: string;
}

export interface MahasiswaRawItem {
  npm?: string;
  id?: string | number;
  nama_lengkap?: string;
  email?: string;
  timestamp?: string;
  status?: string;
  pengguna?: MahasiswaPengguna;
}

export interface AddMahasiswaPayload {
  nama_lengkap: string;
  npm: string;
  email: string;
}

export interface AddMahasiswaResponse {
  message?: string;
  UUID?: string;
  npm?: string;
  nama_lengkap?: string;
  email?: string;
  password?: string;
  role?: string;
  status?: string;
  timestamp?: string;
  mahasiswa?: {
    npm: string;
  };
}

export interface MahasiswaKelasItem {
  id_kelas: number;
  kelas: {
    nama_kelas: string;
    matakuliah: {
      nama_mk: string;
    };
  };
}

export interface MahasiswaDetailResponse {
  npm: string;
  pengguna: {
    nama_lengkap: string;
    email: string;
    status: StatusPenggunaValue | string;
  };
  pengambilanMatakuliah: MahasiswaKelasItem[];
}

export interface UpdateMahasiswaPayload {
  fullName: string;
  npm: string;
  email: string;
  status: StatusPenggunaValue;
  idKelasDihapus: number[];
}
