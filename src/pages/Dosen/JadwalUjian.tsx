import {useEffect, useState} from "react";

import Card from "@/components/card/Card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, InfoIcon, ArrowUpDown, Hourglass, SquareX } from "lucide-react";
import {
  fetchJadwalUjian,
  fetchReplacementLecturers,
  submitExamSupervisorRequest,
} from "@/services/Dosen/jadwal";
import type { DosenPengawasPenggantiOption } from "@/types/Dosen/dosen";
import type { JadwalUjianResponse } from "@/types/Dosen/jadwalMengajar";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const formatTanggal = (tanggal: string) => {
  const parsedDate = new Date(tanggal);
  if (Number.isNaN(parsedDate.getTime())) return tanggal;

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(parsedDate);
};

type SortColumn = "mataKuliah" | "kelas" | "tanggal" | "lokasi";
function getSortValue(jadwal: JadwalUjianResponse, column: SortColumn): string {
  switch (column) {
    case "mataKuliah":
      return jadwal.matakuliah.nama_mk;
    case "kelas":
      return jadwal.matakuliah.kelas
        .map((kelas) => kelas.nama_kelas)
        .join(", ");
    case "tanggal":
      return jadwal.tanggal;
    case "lokasi":
      return jadwal.ruangan.nama_ruangan;
  }
}

function formatRentangJam(jadwal: JadwalUjianResponse): string {
  return jadwal.jam_mulai && jadwal.jam_selesai
    ? `${jadwal.jam_mulai} - ${jadwal.jam_selesai}`
    : "Waktu belum ditentukan";
}

function getStatusLaporan(jadwal: JadwalUjianResponse) {
  return jadwal.lecturerReport[0]?.statusLaporan;
}

export default function JadwalUjian() {
  const [dataJadwalUjian, setDataJadwalUjian] = useState<JadwalUjianResponse[]>(
    [],
  );
  const [scheduleRefresh, setScheduleRefresh] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [daftarPengawas, setDaftarPengawas] = useState<DosenPengawasPenggantiOption[]>([]);
  const [isLoadingPengawas, setIsLoadingPengawas] = useState(true);
  const [pengawasError, setPengawasError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJadwal, setSelectedJadwal] = useState("");
  const [selectedPengawas, setSelectedPengawas] = useState("");
  const [alasan, setAlasan] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [sortConfig, setSortConfig] = useState<{
    key: SortColumn;
    direction: "asc" | "desc";
  }>({
    key: "tanggal",
    direction: "asc",
  });

  const keyword = searchQuery.toLowerCase();
  const jadwalBelumApprove = dataJadwalUjian.filter(
    (jadwal) => getStatusLaporan(jadwal) !== "Approved",
  );
  const jadwalDapatDiajukan = jadwalBelumApprove.filter(
    (jadwal) => getStatusLaporan(jadwal) !== null,
  );
  const filteredJadwal = jadwalBelumApprove.filter(
    (jadwal) =>
      jadwal.matakuliah.nama_mk.toLowerCase().includes(keyword) ||
      jadwal.matakuliah.kelas.some((kelas) =>
        kelas.nama_kelas.toLowerCase().includes(keyword),
      ) ||
      jadwal.ruangan.nama_ruangan.toLowerCase().includes(keyword) ||
      jadwal.tanggal.includes(keyword),
  );

  const handleSort = (key: SortColumn) => {
    setSortConfig((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
    setCurrentPage(1);
  };

  const sortedJadwal = [...filteredJadwal].sort((a, b) => {
    const comparison = getSortValue(a, sortConfig.key).localeCompare(
      getSortValue(b, sortConfig.key),
      "id",
      {
        numeric: true,
        sensitivity: "base",
      },
    );

    return sortConfig.direction === "asc" ? comparison : -comparison;
  });

  const totalPages = Math.max(1, Math.ceil(sortedJadwal.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentJadwal = sortedJadwal.slice(
    startIndex,
    startIndex + itemsPerPage,
  );
  const selectedSchedule = dataJadwalUjian.find(
    (jadwal) => String(jadwal.id_jadwalUjian) === selectedJadwal,
  );

  const resetModal = () => {
    setSelectedJadwal("");
    setSelectedPengawas("");
    setAlasan("");
    setPengawasError("");
  };

  const handleModalOpenChange = (open: boolean) => {
    setIsModalOpen(open);
    if (!open) resetModal();
  };

  const handleSubmitPengajuan = async () => {
    if (!selectedJadwal || !selectedSchedule || !selectedPengawas || !alasan.trim()) return;

    setIsSubmitting(true);
    try {
      await submitExamSupervisorRequest({
        examId: Number(selectedJadwal),
        nidnPengganti: selectedPengawas,
        deskripsi: alasan.trim(),
      });
      setScheduleRefresh((current) => current + 1);
      handleModalOpenChange(false);
      window.alert("Pengajuan pergantian pengawas berhasil dikirim.");
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Gagal mengirim pengajuan pergantian pengawas",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function loadJadwal(isInitialLoad = false) {
      try {
        const data = await fetchJadwalUjian();
        if (!cancelled) {
          setDataJadwalUjian(data);
          setError("");
        }
      } catch (error) {
        if (!cancelled && isInitialLoad) {
          setError(
            error instanceof Error
              ? error.message
              : "Gagal memuat jadwal ujian",
          );
        }
      } finally {
        if (!cancelled && isInitialLoad) setIsLoading(false);
      }
    }

    void loadJadwal(true);
    const refreshInterval = window.setInterval(() => {
      void loadJadwal();
    }, 30_000);

    return () => {
      cancelled = true;
      window.clearInterval(refreshInterval);
    };
  }, [scheduleRefresh]);

  useEffect(() => {
    let cancelled = false;

    async function loadPengawas() {
      try {
        const data = await fetchReplacementLecturers();
        if (!cancelled) setDaftarPengawas(data);
      } catch (error) {
        if (!cancelled) {
          setPengawasError(
            error instanceof Error ? error.message : "Gagal memuat daftar dosen",
          );
        }
      } finally {
        if (!cancelled) setIsLoadingPengawas(false);
      }
    }

    void loadPengawas();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex w-full flex-col gap-6 px-8 py-12">
      <header className="flex w-full items-center justify-between">
        <h1 className="text-3xl font-bold">Jadwal Ujian</h1>

        <Button
          variant="third"
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="bg-[#4F75D9] text-white hover:bg-[#4166C5]"
        >
          <InfoIcon size={16} />
          Hubungi Admin
        </Button>
      </header>

      <Card className="w-full rounded-xl border border-[#E2E8F0] shadow-none">
        <Card.Content className="flex flex-col gap-3 p-4">
          <div className="flex items-center">
            <div className="relative w-full max-w-[275px]">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              />

              <Input
                type="text"
                placeholder="Cari"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 pl-9 text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
            <table className="w-full min-w-[700px] table-fixed text-sm">
              <thead>
                <tr className="h-16 border-b border-[#E2E8F0] text-[14px] text-[#64748B]">
                  <th className="w-[30%] px-4 text-center font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort("mataKuliah")}
                      className="inline-flex items-center justify-center gap-1"
                    >
                      Mata Kuliah
                      <ArrowUpDown size={16} />
                    </button>
                  </th>

                  <th className="w-[20%] px-4 text-center font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort("kelas")}
                      className="inline-flex items-center justify-center gap-1"
                    >
                      Kelas
                      <ArrowUpDown size={12} />
                    </button>
                  </th>

                  <th className="w-[30%] px-4 text-center font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort("tanggal")}
                      className="inline-flex items-center justify-center gap-1"
                    >
                      Hari, Tanggal
                      <ArrowUpDown size={12} />
                    </button>
                  </th>

                  <th className="w-[20%] px-4 text-center font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort("lokasi")}
                      className="inline-flex items-center justify-center gap-1"
                    >
                      Lokasi
                      <ArrowUpDown size={12} />
                    </button>
                  </th>
                </tr>
              </thead>

              <tbody>
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-12 text-center text-sm text-gray-400"
                    >
                      Memuat jadwal ujian...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-12 text-center text-sm text-red-500"
                    >
                      {error}
                    </td>
                  </tr>
                ) : currentJadwal.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-12 text-center text-sm text-gray-400"
                    >
                      Jadwal ujian tidak ditemukan.
                    </td>
                  </tr>
                ) : (
                  currentJadwal.map((jadwal) => (
                    <tr
                      key={jadwal.id_jadwalUjian}
                      className={`border-b border-[#E2E8F0] last:border-0 ${
                        getStatusLaporan(jadwal) === null
                          ? "bg-[#FFF3CD]"
                          : ""
                      }`}
                    >
                      <td className="px-4 py-6 text-center text-sm font-medium text-[#1E293B]">
                        <div className="flex items-center justify-center gap-2">
                          <span>{jadwal.matakuliah.nama_mk}</span>
                          {getStatusLaporan(jadwal) === null && (
                            <span
                              tabIndex={0}
                              aria-label="Pengajuan pergantian pengawas menunggu"
                              className="group relative inline-flex shrink-0"
                            >
                              <Hourglass
                                size={17}
                                className="text-amber-700"
                                aria-hidden="true"
                              />
                              <span
                                role="tooltip"
                                className="pointer-events-none invisible absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
                              >
                                Pengajuan pergantian pengawas menunggu keputusan admin
                              </span>
                            </span>
                          )}
                          {getStatusLaporan(jadwal) === "Decline" && (
                            <span
                              tabIndex={0}
                              aria-label="Pengajuan pergantian pengawas ditolak"
                              className="group relative inline-flex shrink-0"
                            >
                              <SquareX
                                size={17}
                                className="text-red-600"
                                aria-hidden="true"
                              />
                              <span
                                role="tooltip"
                                className="pointer-events-none invisible absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
                              >
                                Pengajuan pergantian pengawas ditolak
                              </span>
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-6 text-center text-sm text-[#475569]">
                        {getSortValue(jadwal, "kelas")}
                      </td>

                      <td className="px-4 py-6 text-center text-sm text-[#475569]">
                        <div className="flex flex-col gap-1">
                          <span>{formatTanggal(jadwal.tanggal)}</span>
                          <span>{formatRentangJam(jadwal)}</span>
                        </div>
                      </td>

                      <td className="px-4 py-6 text-center text-sm text-[#475569]">
                        {jadwal.ruangan.nama_ruangan}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card.Content>

        <Card.Footer className="flex flex-col items-center justify-between gap-3 px-5 py-4 sm:flex-row">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>Tampilkan</span>

            <Select
              value={String(itemsPerPage)}
              onValueChange={(value) => {
                if (value) {
                  setItemsPerPage(Number(value));
                  setCurrentPage(1);
                }
              }}
            >
              <SelectTrigger className="h-8 w-20">
                <SelectValue />
              </SelectTrigger>

              <SelectContent align="start">
                <SelectGroup>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <span className="whitespace-nowrap">
              dari {filteredJadwal.length} data
            </span>
          </div>

          <Pagination className="mx-0 w-fit">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(event) => {
                    event.preventDefault();
                    setCurrentPage((page) => Math.max(1, page - 1));
                  }}
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      isActive={page === currentPage}
                      onClick={(event) => {
                        event.preventDefault();
                        setCurrentPage(page);
                      }}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ),
              )}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(event) => {
                    event.preventDefault();
                    setCurrentPage((page) => Math.min(totalPages, page + 1));
                  }}
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </Card.Footer>
      </Card>

      <Dialog
        open={isModalOpen}
        onOpenChange={handleModalOpenChange}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Pengajuan Pergantian Pengawas</DialogTitle>

            <DialogDescription>
              Pilih jadwal ujian yang ingin diajukan untuk pergantian pengawas
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-5 py-2">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Jadwal Ujian</label>

              <Select
                value={selectedJadwal}
                onValueChange={(value) => setSelectedJadwal(value ?? "")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih jadwal ujian">
                    {selectedSchedule &&
                      `${selectedSchedule.matakuliah.nama_mk} - ${formatTanggal(selectedSchedule.tanggal)}`}
                  </SelectValue>
                </SelectTrigger>

                <SelectContent>
                  {jadwalDapatDiajukan.length > 0 ? (
                    jadwalDapatDiajukan.map((jadwal) => (
                      <SelectItem
                        key={jadwal.id_jadwalUjian}
                        value={String(jadwal.id_jadwalUjian)}
                      >
                        {jadwal.matakuliah.nama_mk} -{" "}
                        {formatTanggal(jadwal.tanggal)}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="__empty__" disabled>
                      Tidak ada jadwal ujian yang dapat diajukan
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {selectedSchedule && (
              <div className="rounded-lg bg-gray-50 p-3 text-sm">
                <div className="flex flex-col gap-1">
                  <p className="font-medium">
                    {selectedSchedule.matakuliah.nama_mk}
                  </p>

                  <p className="text-gray-500">
                    Kelas {getSortValue(selectedSchedule, "kelas")}
                  </p>

                  <p className="text-gray-500">
                    {selectedSchedule.ruangan.nama_ruangan}
                  </p>

                  <p className="text-gray-500">
                    {formatTanggal(selectedSchedule.tanggal)} ·{" "}
                    {formatRentangJam(selectedSchedule)}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label htmlFor="pengawas-pengganti" className="text-sm font-medium">
                Kandidat Pengawas Pengganti
              </label>
              <Select
                value={selectedPengawas}
                onValueChange={(value) => setSelectedPengawas(value ?? "")}
              >
                <SelectTrigger id="pengawas-pengganti" className="w-full">
                  <SelectValue
                    placeholder={
                      isLoadingPengawas ? "Memuat daftar dosen..." : "Pilih kandidat pengawas"
                    }
                  >
                    {daftarPengawas.find((dosen) => dosen.nidn === selectedPengawas)
                      ?.nama_lengkap}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="[&_.lucide-check]:hidden">
                  {daftarPengawas.length > 0 ? (
                    daftarPengawas.map((dosen) => (
                      <SelectItem
                        key={dosen.nidn}
                        value={dosen.nidn.trim()}
                        className="pr-2"
                      >
                        {dosen.nama_lengkap}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="__empty__" disabled>
                      {isLoadingPengawas ? "Memuat daftar dosen..." : "Daftar dosen kosong"}
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              {pengawasError && (
                <p className="text-sm text-red-600">{pengawasError}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="alasan-pengajuan" className="text-sm font-medium">
                Alasan
              </label>
              <textarea
                id="alasan-pengajuan"
                value={alasan}
                onChange={(event) => setAlasan(event.target.value)}
                placeholder="Tuliskan alasan pengajuan pergantian pengawas"
                rows={4}
                className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              type="button"
              onClick={() => handleModalOpenChange(false)}
            >
              Batal
            </Button>

            <Button
              type="button"
              disabled={
                !selectedJadwal ||
                !selectedPengawas ||
                !alasan.trim() ||
                isSubmitting
              }
              className="bg-[#4F75D9] text-white hover:bg-[#4166C5]"
              onClick={handleSubmitPengajuan}
            >
              {isSubmitting ? "Mengirim..." : "Kirim Pengajuan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
