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
