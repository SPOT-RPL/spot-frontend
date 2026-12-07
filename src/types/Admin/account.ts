export interface PenggunaAccount {
  nama_lengkap: string;
  email: string;
  timestamp?: string;
  status: string;
}

export interface AdminUserAccount {
  id: string | number;
  nama_lengkap: string;
  email: string;
  timeStamp: string;
  status: string;
  pengguna?: PenggunaAccount;
}

export type AccountSortField = "nama" | "email" | "waktu" | "status";
export type AccountSortOrder = "asc" | "desc";
export type AccountStatusFilter = "Semua Status" | "Aktif" | "Tidak Aktif";

export interface AccountStatusCounts {
  all: number;
  active: number;
  inactive: number;
}
