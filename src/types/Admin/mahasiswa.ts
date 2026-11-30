export interface MahasiswaPengguna {
  nama_lengkap: string;
  email: string;
  timeStamp: string;
  status: string;
}

export interface MahasiswaResponse {
  id: string | number;
  npm?: string;
  nama_lengkap: string;
  email: string;
  timeStamp: string;
  status: string;
  pengguna?: MahasiswaPengguna;
}

export interface MahasiswaRawItem {
  npm?: string;
  id?: string | number;
  nama_lengkap?: string;
  email?: string;
  timeStamp?: string;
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

export type TambahMahasiswaPayload = AddMahasiswaPayload;
export type TambahMahasiswaResponse = AddMahasiswaResponse;
