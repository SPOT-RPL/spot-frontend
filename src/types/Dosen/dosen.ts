export interface NamaDosen {
  pengguna: {
    nama_lengkap: string;
  };
}

export interface DashboardDosenResponse {
  nama_lengkap: string;
  statistics: {
    courses: number;
    projects: number;
    jadwal: number;
  };
  presentation: {
    id_jadwal: number;
    tanggal: string;
    jam_mulai: string;
    jam_selesai: string;
    kelompok: {
      id_kelompok: number;
      tugasBesar: {
        kelas: {
          matakuliah: {
            nama_mk: string;
          };
        };
      };
    };
  }[];
  activities: {
    id_aktivitas: number;
    userId: string;
    jenis_aktivitas: string;
    detail: string;
    waktu: string;
    pengguna: {
      nama_lengkap: string;
      email: string;
    };
  }[];
}

export interface KelasAjarDosenResponse {
  id_kelas: number;
  nama_kelas: string;
  matakuliah: {
    nama_mk: string;
  };
}

export interface CreateProjectRequest {
  classId: number;
  description: string;
  startRegistrationTime: string;
  endRegistrationTime: string;
  groupAmount: number;
  maxGroupSize: number;
}
