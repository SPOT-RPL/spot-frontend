export interface Jadwal {
  id: string | number;
  title: string;
  location: string;
}

export interface JadwalMatkulResponse {
  id_jadwalKuliah: string | number;
  hari: string;
  jam_mulai: string;
  jam_akhir: string;
  ruangan: {
    nama_ruangan: string;
  };
  kelas: {
    nama_kelas: string;
    matakuliah: {
      nama_mk: string;
    };
    dosen: {
      pengguna: {
        nama_lengkap: string;
      };
    };
  };
}

export interface JadwalUjianResponse {
  id_jadwalUjian: string | number;
  tanggal: string;
  jam_mulai: string | null;
  jam_selesai: string | null;
  matakuliah: {
    nama_mk: string;
    kelas: {
      nama_kelas: string;
    }[];
  };
  ruangan: {
    nama_ruangan: string;
  };
  lecturerReport: {
    id_report: number;
    statusLaporan: string | null;
  }[];
}

export interface SubmitPengajuanGantiPengawas {
  examId: number;
  nidnPengganti: string;
  deskripsi: string;
}
