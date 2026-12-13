import { apiFetch } from "@/lib/apiFetch";
import type {
  PengajuanPengawasItem,
  PengajuanPengawasRawItem,
} from "@/types/Admin/pengajuanPengawas";

export async function fetchPengajuanPengawas(): Promise<
  PengajuanPengawasItem[]
> {
  const response = await apiFetch("/api/admin/lecturer-reports", {
    method: "GET",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Gagal mengambil data pengajuan pengawas",
    );
  }

  if (!Array.isArray(data)) {
    return [];
  }

  return (data as PengajuanPengawasRawItem[]).map((item) => {
    const nidnPelapor = (item.nidn || item.pelapor?.nidn || "").trim();
    const nidnPengganti = (
      item.nidnPengganti ||
      item.pengganti?.nidn ||
      ""
    ).trim();
    const nidnDosenPengawas = (item.ujian?.nidnDosenPengawas || "").trim();

    const isApproved =
      Boolean(nidnDosenPengawas) &&
      Boolean(nidnPelapor) &&
      nidnDosenPengawas !== nidnPelapor;

    return {
      id_report: item.id_report,
      id_jadwalUjian: item.id_jadwalUjian,
      nidn: nidnPelapor,
      nidnPengganti,
      status: isApproved ? "Approved" : "Pending",
      dosen: {
        nama_lengkap: item.pelapor?.pengguna?.nama_lengkap || "-",
      },
      pengganti: {
        nama_lengkap: item.pengganti?.pengguna?.nama_lengkap || "-",
      },
      matakuliah: {
        kode_mk: item.ujian?.matakuliah?.kode_mk || item.ujian?.kode_mk || "-",
        nama_mk: item.ujian?.matakuliah?.nama_mk || "-",
      },
      jadwalUjian: {
        id_ruangan: item.ujian?.id_ruangan ?? item.ujian?.ruangan?.id_ruangan ?? 0,
        tanggal: (item.ujian?.tanggal || "").slice(0, 10),
        jam_mulai: (item.ujian?.jam_mulai || "").slice(0, 5),
        jam_selesai: (item.ujian?.jam_selesai || "").slice(0, 5),
        nama_ruangan: item.ujian?.ruangan?.nama_ruangan || "-",
        nidnDosenPengawas,
      },
      alasan: item.deskripsi?.trim() || "",
    };
  });
}

export async function approvePengajuanPengawas(
  ticket: PengajuanPengawasItem,
  nidnPengawasBaru: string,
): Promise<void> {
  const response = await apiFetch(
    `/api/admin/exam-schedule/${ticket.id_jadwalUjian}`,
    {
      method: "PUT",
      body: JSON.stringify({
        kode_mk: ticket.matakuliah.kode_mk,
        id_ruangan: ticket.jadwalUjian.id_ruangan,
        tanggal: ticket.jadwalUjian.tanggal.slice(0, 10),
        jam_mulai: ticket.jadwalUjian.jam_mulai.slice(0, 5),
        jam_selesai: ticket.jadwalUjian.jam_selesai.slice(0, 5),
        nidnDosenPengawas: nidnPengawasBaru.trim(),
      }),
    },
  );

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || "Gagal menyetujui pengajuan pengawas",
    );
  }
}
