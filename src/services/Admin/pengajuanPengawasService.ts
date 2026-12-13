import { apiFetch } from "@/lib/apiFetch";
import type {
  BackendReportStatus,
  PengajuanPengawasItem,
  PengajuanPengawasRawItem,
  TicketStatus,
} from "@/types/Admin/pengajuanPengawas";

function buildReportDuplicateKey(item: PengajuanPengawasItem): string {
  return [
    item.nidn,
    item.matakuliah.kode_mk,
    item.jadwalUjian.tanggal,
    item.jadwalUjian.jam_mulai,
    item.jadwalUjian.jam_selesai,
    item.nidnPengganti,
  ]
    .map((val) => val.trim().toLowerCase())
    .join("|");
}

/**
 * Menggabungkan pengajuan duplikat (dosen pengaju, mata kuliah, waktu, dan
 * dosen pengganti sama) dengan mempertahankan ticket terbaru (`id_report` terbesar).
 */
function deduplicateReports(
  items: PengajuanPengawasItem[],
): PengajuanPengawasItem[] {
  const seen = new Set<string>();
  const sortedNewestFirst = [...items].sort(
    (a, b) => b.id_report - a.id_report,
  );

  return sortedNewestFirst.filter((item) => {
    const key = buildReportDuplicateKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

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

  const mapped = (data as PengajuanPengawasRawItem[]).map((item) => {
    const nidnPelapor = (item.nidn || item.pelapor?.nidn || "").trim();
    const nidnPengganti = (
      item.nidnPengganti ||
      item.pengganti?.nidn ||
      ""
    ).trim();
    const nidnDosenPengawas = (item.ujian?.nidnDosenPengawas || "").trim();

    let status: TicketStatus = "Pending";
    if (item.statusLaporan === "Approved") {
      status = "Approved";
    } else if (item.statusLaporan === "Decline") {
      status = "Declined";
    } else if (
      Boolean(nidnDosenPengawas) &&
      Boolean(nidnPelapor) &&
      nidnDosenPengawas !== nidnPelapor
    ) {
      status = "Approved";
    }

    return {
      id_report: item.id_report,
      id_jadwalUjian: item.id_jadwalUjian,
      nidn: nidnPelapor,
      nidnPengganti,
      status,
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

  return deduplicateReports(mapped);
}

export async function updatePengajuanPengawasStatus(
  reportId: number,
  statusLaporan: BackendReportStatus,
): Promise<void> {
  const response = await apiFetch(`/api/admin/lecturer-reports/${reportId}`, {
    method: "PUT",
    body: JSON.stringify({ statusLaporan }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.message ||
        data?.messaage ||
        data?.error ||
        "Gagal memperbarui status pengajuan pengawas",
    );
  }
}
