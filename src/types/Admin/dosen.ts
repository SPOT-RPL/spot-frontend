import type { AdminUserAccount, PenggunaAccount } from "./account";
import type { StatusPenggunaValue } from "./mahasiswa";

export type DosenPengguna = PenggunaAccount;

export interface DosenResponse extends AdminUserAccount {
  nidn?: string;
}

export interface DosenRawItem {
  nidn?: string;
  id?: string | number;
  nama_lengkap?: string;
  email?: string;
  timestamp?: string;
  status?: string;
  pengguna?: DosenPengguna;
}

export interface AddDosenPayload {
  nama_lengkap: string;
  nidn: string;
  email: string;
}

export interface AddDosenResponse {
  message?: string;
  UUID?: string;
  nidn?: string;
  nama_lengkap?: string;
  email?: string;
  password?: string;
  role?: string;
  status?: string;
  timestamp?: string;
  dosen?: {
    nidn: string;
  };
}

export interface DosenKelasItem {
  nama_kelas: string;
  matakuliah: {
    nama_mk: string;
  };
}

export interface DosenDetailResponse {
  nidn: string;
  pengguna: {
    nama_lengkap: string;
    email: string;
    status: StatusPenggunaValue | string;
  };
  kelas?: DosenKelasItem[];
}

export interface UpdateDosenPayload {
  fullName: string;
  nidn: string;
  email: string;
  status: StatusPenggunaValue;
}
