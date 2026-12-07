import type { AdminUserAccount, PenggunaAccount } from "./account";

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
  nama_lengkap?: string;
  email?: string;
  dosen?: {
    nidn: string;
  };
}
