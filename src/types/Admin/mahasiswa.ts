import type { AdminUserAccount, PenggunaAccount } from "./account";

export type MahasiswaPengguna = PenggunaAccount;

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
  nama_lengkap?: string;
  email?: string;
  mahasiswa?: {
    npm: string;
  };
}
