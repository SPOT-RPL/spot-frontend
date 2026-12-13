export interface GantiDosenPengawasResponse {
  nidn: string;
  pengguna: {
    nama_lengkap: string;
  };
}

export interface DosenPengawasPenggantiOption {
  nidn: string;
  nama_lengkap: string;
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

export interface LecturerPresentationScheduleResponse {
  id_jadwal: number;
  id_ruangan: number;
  id_kelompok: number;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  timestamp: string;
  ruangan: {
    id_ruangan: number;
    nama_ruangan: string;
  };
  kelompok: {
    id_kelompok: number;
    tugasBesar: {
      kelas: {
        matakuliah: {
          kode_mk: string;
          nama_mk: string;
        };
      };
    };
  };
}

export interface PresentasiTerjadwalDosen {
  id: number;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  group: string;
  room: string;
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

export type StatusTugasBesar = "Pendaftaran" | "Penjadwalan" | "Presentasi" | "Selesai";
export type StatusPendaftaran = "Terbuka" | "Tertutup";

export interface TugasBesarDosenResponse {
  id_tubes: number;
  id_kelas: number;
  deskripsi: string;
  jumlah_kel: number;
  maksimal_kel: number;
  pendaftaran_mulai: string;
  pendaftaran_akhir: string;
  status_tugas_besar: StatusTugasBesar;
  status_pendaftaran: StatusPendaftaran;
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
  status: StatusTugasBesar;
  description: string;
  registration: string;
  groups: number;
  students: number;
}

export interface DetailTubesData{
  id:number;
  mataKuliah: string;
  dosen: string;
  kelas: string;
  statusTugasBesar: StatusTugasBesar;
  statusPendaftaran: StatusPendaftaran;
  deskripsi: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  jumlahKelompok: number;
  maksimalAnggota: number;
}

export interface KelompokTubesCard{
  id: number;
  nama: string;
  status: "Terbuka" | "Lengkap";
  anggota: {
    id: string;
    nama: string;
    initial: string;
  }[];
  kapasitas: number;
  jadwal: {
    tanggal: string;
    jamMulai: string;
    jamSelesai: string;
    ruangan: string;
  } | null;
}

export interface ProjectDetailResponse extends Omit<TugasBesarDosenResponse, "kelas" | "jumlah_mahasiswa">{
  kelas: TugasBesarDosenResponse["kelas"] & {
    dosen: {
      pengguna: {
        nama_lengkap: string;
        email: string;
      };
    };
  };
}

export interface ProjectGroupResponse{
  id_kelompok: number;
  id_tubes: number;
  statusKelompok: "Terbuka" | "Kurang" | "Penuh";
  timestamp: string;
  tugasBesar: {
    kelas: {
      matakuliah: {
        nama_mk: string;
      };
    };
  };
  jadwalPresentasi: {
    id_jadwal: number;
    id_ruangan: number;
    id_kelompok: number;
    tanggal: string;
    jam_mulai: string;
    jam_selesai: string;
    timestamp: string;
    ruangan:{
      id_ruangan: number;
      nama_ruangan: string;
    };
  } | null;
  anggotaKelompok: {
    id_kelompok: number;
    npm_mahasiswa: string;
    mahasiswa:{
      pengguna: {
        nama_lengkap: string;
        email: string;
      };
    };
  }[];
}

export interface ProjectStudentResponse {
  npm: string;
  fullName: string;
}

export interface ProjectStudentOption {
  npm: string;
  nama: string;
  initial: string;
}

export interface UpdateProjectGroupMembers {
  npm: string[];
}

export interface SaveGroupScheduleRequest {
  date: string;
  startTime: string;
  endTime: string;
  roomId: number;
}

export interface RuanganResponse {
  id_ruangan: number;
  nama_ruangan: string;
}

export interface GroupScheduleResponse {
  name: string;
  courseSchedules: {
    namaKelas: string;
    kodeMK: string;
    namaMK: string;
    namaRuangan: string;
    id_jadwalKuliah: number;
    id_kelas: number;
    id_ruangan: number;
    hari: string;
    jam_mulai: string;
    jam_akhir: string;
    timestamp: string;
  }[][];
  examSchedules: {
    namaKelas: string;
    kodeMK: string;
    namaMK: string;
    namaRuangan: string;
    id_jadwalUjian: number;
    kode_mk: string;
    id_ruangan: number;
    tanggal: string;
    jam_mulai: string;
    jam_selesai: string;
    timestamp: string;
    nidnDosenPengawas: string;
  }[][];
}

export interface UpdateProjectTimeline {
  description: string;
  start: string;
  end: string;
  groupAmount: number;
  maxGroupSize: number;
  registrationStatus: StatusPendaftaran;
}

export interface UpdateProjectStatus {
  newStatus: StatusTugasBesar;
}
