export type TicketStatus = "Pending" | "Approved" | "Declined";
export type BackendReportStatus = "Approved" | "Decline";

export interface PengajuanPengawasRawItem {
  id_report: number;
  nidn: string;
  id_jadwalUjian: number;
  nidnPengganti: string;
  deskripsi?: string;
  statusLaporan?: BackendReportStatus | null;
  pelapor?: {
    nidn?: string;
    pengguna?: {
      nama_lengkap?: string;
    };
  };
  pengganti?: {
    nidn?: string;
    pengguna?: {
      nama_lengkap?: string;
    };
  };
  ujian?: {
    id_jadwalUjian?: number;
    kode_mk?: string;
    id_ruangan?: number;
    tanggal?: string;
    jam_mulai?: string;
    jam_selesai?: string;
    nidnDosenPengawas?: string;
    matakuliah?: {
      kode_mk?: string;
      nama_mk?: string;
    };
    ruangan?: {
      id_ruangan?: number;
      nama_ruangan?: string;
    };
  };
}

export interface PengajuanPengawasItem {
  id_report: number;
  id_jadwalUjian: number;
  nidn: string;
  nidnPengganti: string;
  status: TicketStatus;
  dosen: {
    nama_lengkap: string;
  };
  pengganti: {
    nama_lengkap: string;
  };
  matakuliah: {
    kode_mk: string;
    nama_mk: string;
  };
  jadwalUjian: {
    id_ruangan: number;
    tanggal: string;
    jam_mulai: string;
    jam_selesai: string;
    nama_ruangan: string;
    nidnDosenPengawas: string;
  };
  alasan: string;
}
