import { useEffect, useState } from "react";
import Card from "@/components/card/Card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, InfoIcon, ArrowUpDown } from "lucide-react";
import { fetchJadwalUjian } from "@/services/Dosen/jadwal";
import type { JadwalUjianResponse } from "@/types/Dosen/jadwalMengajar";
import type { namaDosen } from "@/types/Dosen/dosen";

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

export default function JadwalUjian() {
  const [dataJadwalUjian, setDataJadwalUjian] = useState<JadwalUjianResponse[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [dosen, setDosen] = useState<namaDosen[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJadwal, setSelectedJadwal] = useState("");
  const [selectedPengawas, setSelectedPengawas] = useState("");

  const [sortConfig, setSortConfig] = useState<{
    key: SortColumn;
    direction: "asc" | "desc";
  }>({
    key: "tanggal",
    direction: "asc",
  });

  const keyword = searchQuery.toLowerCase();
  const filteredJadwal = dataJadwalUjian.filter(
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
  };

  const handleModalOpenChange = (open: boolean) => {
    setIsModalOpen(open);
    if (!open) resetModal();
  };

  const handleSubmitPengajuan = () => {
    if (!selectedJadwal || !selectedPengawas) return;

    console.log({
      jadwalId: Number(selectedJadwal),
      pengawasPengganti: selectedPengawas,
    });
    handleModalOpenChange(false);
  };

  useEffect(() => {
    async function loadJadwal() {
      try {
        const data = await fetchJadwalUjian();
        setDataJadwalUjian(data.examSchedule);
        setDosen(data.replacementLecturer);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Gagal memuat jadwal ujian",
        );
      } finally {
        setIsLoading(false);
      }
    }
    void loadJadwal();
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
                      className="border-b border-[#E2E8F0] last:border-0"
                    >
                      <td className="px-4 py-6 text-center text-sm font-medium text-[#1E293B]">
                        {jadwal.matakuliah.nama_mk}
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
                  {dataJadwalUjian.map((jadwal) => (
                    <SelectItem
                      key={jadwal.id_jadwalUjian}
                      value={String(jadwal.id_jadwalUjian)}
                    >
                      {jadwal.matakuliah.nama_mk} -{" "}
                      {formatTanggal(jadwal.tanggal)}
                    </SelectItem>
                  ))}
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
              <label className="text-sm font-medium">
                Kandidat Pengawas Pengganti
              </label>

              <Select
                value={selectedPengawas}
                onValueChange={(value) => setSelectedPengawas(value ?? "")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih kandidat pengawas"/>
                </SelectTrigger>

                <SelectContent className="[&_.lucide-check]:hidden">
                  {dosen.map((pengawas) => (
                    <SelectItem
                      className="pr-2"
                      key={pengawas.pengguna.nama_lengkap}
                      value={pengawas.pengguna.nama_lengkap}
                    >
                      {pengawas.pengguna.nama_lengkap}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
              disabled={!selectedJadwal || !selectedPengawas}
              className="bg-[#4F75D9] text-white hover:bg-[#4166C5]"
              onClick={handleSubmitPengajuan}
            >
              Kirim Pengajuan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
