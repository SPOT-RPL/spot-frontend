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

export interface TugasBesarDosenResponse {
  id_tubes: number;
  id_kelas: number;
  deskripsi: string;
  jumlah_kel: number;
  maksimal_kel: number;
  pendaftaran_mulai: string;
  pendaftaran_akhir: string;
  statusPendaftaran: "Pendaftaran" | "Penjadwalan"| "Presentasi" | "Selesai";
  kelas: {
    id_kelas: number;
    kode_mk: string;
    nidn: string;
    nama_kelas: string;
    timestamp: string;
    matakuliah: {
      kode_mk: string;
      nama_mk: string;
      timestamp: string;
    };
  };
  jumlah_mahasiswa: number;
}

export interface TugasBesarDosenCard {
  id: number;
  title: string;
  status: "Pendaftaran" | "Terjadwal" | "Selesai";
  description: string;
  registration: string;
  groups: number;
  students: number;
}