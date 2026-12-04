import { useState } from "react";

import Card from "@/components/card/Card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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

import { Search, InfoIcon, ArrowUpDown } from "lucide-react";

// type JadwalUjian = {
//   id: number;
//   mataKuliah: string;
//   kelas: string;
//   tanggal: string;
//   jamMulai: string;
//   jamSelesai: string;
//   lokasi: string;
// };

// Dummy data
const dataJadwalUjian: JadwalUjian[] = [
  {
    id: 1,
    mataKuliah: "Rekayasa Perangkat Lunak",
    kelas: "Kelas - B",
    tanggal: "2026-08-17",
    jamMulai: "13:00",
    jamSelesai: "15:00",
    lokasi: "PPAG AG2U 06.01.02",
  },
  {
    id: 2,
    mataKuliah: "Basis Data",
    kelas: "Kelas - A",
    tanggal: "2026-08-18",
    jamMulai: "08:00",
    jamSelesai: "10:00",
    lokasi: "Gedung 9 03.02.01",
  },
  {
    id: 3,
    mataKuliah: "Pemrograman Berbasis Web",
    kelas: "Kelas - C",
    tanggal: "2026-08-18",
    jamMulai: "10:00",
    jamSelesai: "12:00",
    lokasi: "PPAG AG2U 05.02.01",
  },
  {
    id: 4,
    mataKuliah: "Kecerdasan Buatan",
    kelas: "Kelas - A",
    tanggal: "2026-08-19",
    jamMulai: "13:00",
    jamSelesai: "15:00",
    lokasi: "Gedung 10 02.01.01",
  },
  {
    id: 5,
    mataKuliah: "Sistem Operasi",
    kelas: "Kelas - B",
    tanggal: "2026-08-20",
    jamMulai: "08:00",
    jamSelesai: "10:00",
    lokasi: "PPAG AG2U 06.01.02",
  },
  {
    id: 6,
    mataKuliah: "Struktur Data",
    kelas: "Kelas - A",
    tanggal: "2026-08-20",
    jamMulai: "13:00",
    jamSelesai: "15:00",
    lokasi: "Gedung 9 03.02.02",
  },
  {
    id: 7,
    mataKuliah: "Analisis dan Perancangan Sistem",
    kelas: "Kelas - C",
    tanggal: "2026-08-21",
    jamMulai: "08:00",
    jamSelesai: "10:00",
    lokasi: "PPAG AG2U 05.01.01",
  },
  {
    id: 8,
    mataKuliah: "Jaringan Komputer",
    kelas: "Kelas - B",
    tanggal: "2026-08-21",
    jamMulai: "10:00",
    jamSelesai: "12:00",
    lokasi: "Gedung 10 02.02.01",
  },
  {
    id: 9,
    mataKuliah: "Interaksi Manusia dan Komputer",
    kelas: "Kelas - A",
    tanggal: "2026-08-24",
    jamMulai: "13:00",
    jamSelesai: "15:00",
    lokasi: "PPAG AG2U 06.01.02",
  },
  {
    id: 10,
    mataKuliah: "Pemrograman Berorientasi Objek",
    kelas: "Kelas - C",
    tanggal: "2026-08-25",
    jamMulai: "08:00",
    jamSelesai: "10:00",
    lokasi: "Gedung 9 03.02.01",
  },
];

const dosen = [
  { id: 1, nama: "Dr. Budi Santoso, S.T., M.T." },
  { id: 2, nama: "Dr. Andi Wijaya, S.Kom., M.Kom." },
  { id: 3, nama: "Maria Natalia, S.T., M.T." },
  { id: 4, nama: "Rizky Pratama, S.Kom., M.Kom." },
];

const formatTanggal = (tanggal: string) => {
  const [tahun, bulan, hari] = tanggal.split("-");
  return `${hari}-${bulan}-${tahun}`;
};

export default function JadwalUjian() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJadwal, setSelectedJadwal] = useState("");
  const [selectedPengawas, setSelectedPengawas] = useState("");

  const [sortConfig, setSortConfig] = useState<{
    key: keyof JadwalUjian;
    direction: "asc" | "desc";
  }>({
    key: "tanggal",
    direction: "asc",
  });

  const filteredJadwal = dataJadwalUjian.filter((jadwal) => {
    const keyword = searchQuery.toLowerCase();

    return (
      jadwal.mataKuliah.toLowerCase().includes(keyword) ||
      jadwal.kelas.toLowerCase().includes(keyword) ||
      jadwal.lokasi.toLowerCase().includes(keyword) ||
      jadwal.tanggal.includes(keyword)
    );
  });

  const handleSort = (key: keyof JadwalUjian) => {
    setSortConfig((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc"
          ? "desc"
          : "asc",
    }));
    setCurrentPage(1);
  };

  const sortedJadwal = [...filteredJadwal].sort((a, b) => {
    const valueA = a[sortConfig.key];
    const valueB = b[sortConfig.key];

    const comparison = String(valueA).localeCompare(String(valueB), "id", {
      numeric: true,
      sensitivity: "base",
    });

    return sortConfig.direction === "asc" ? comparison : -comparison;
  });

  const totalPages = Math.max(1, Math.ceil(sortedJadwal.length / itemsPerPage),);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentJadwal = sortedJadwal.slice(startIndex, startIndex + itemsPerPage,);

  const resetModal = () => {
    setSelectedJadwal("");
    setSelectedPengawas("");
  };

  const handleSubmitPengajuan = () => {
    if (!selectedJadwal || !selectedPengawas) return;

    console.log({
      jadwalId: Number(selectedJadwal),
      pengawasPenggantiId: Number(selectedPengawas),
    });
    setIsModalOpen(false);
    resetModal();
  };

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
                {currentJadwal.map((jadwal) => (
                  <tr
                    key={jadwal.id}
                    className="border-b border-[#E2E8F0] last:border-0"
                  >
                    <td className="px-4 py-6 text-center text-sm font-medium text-[#1E293B]">
                      {jadwal.mataKuliah}
                    </td>

                    <td className="px-4 py-6 text-center text-sm text-[#475569]">
                      {jadwal.kelas}
                    </td>

                    <td className="px-4 py-6 text-center text-sm text-[#475569]">
                      <div className="flex flex-col gap-1">
                        <span>{formatTanggal(jadwal.tanggal)}</span>
                        <span>
                          {jadwal.jamMulai} - {jadwal.jamSelesai}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-6 text-center text-sm text-[#475569]">
                      {jadwal.lokasi}
                    </td>
                  </tr>
                ))}

                {filteredJadwal.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-12 text-center text-sm text-gray-400"
                    >
                      Jadwal ujian tidak ditemukan.
                    </td>
                  </tr>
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

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1,
              ).map((page) => (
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
              ))}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(event) => {
                    event.preventDefault();
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1),
                    );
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
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) {
            resetModal();
          }
        }}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Pengajuan Pergantian Pengawas</DialogTitle>

            <DialogDescription>
              Pilih jadwal ujian yang ingin diajukan untuk pergantian pengwas
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-5 py-2">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">
                Jadwal Ujian
              </label>

              <Select
                value={selectedJadwal}
                onValueChange={(value) =>
                  setSelectedJadwal(value ?? "")
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih jadwal ujian" />
                </SelectTrigger>

                <SelectContent>
                  {dataJadwalUjian.map((jadwal) => (
                    <SelectItem
                      key={jadwal.id}
                      value={String(jadwal.id)}
                    >
                      {jadwal.mataKuliah} - {formatTanggal(jadwal.tanggal)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedJadwal && (
              <div className="rounded-lg bg-gray-50 p-3 text-sm">
                {dataJadwalUjian
                  .filter((jadwal) => jadwal.id === Number(selectedJadwal),).map((jadwal) => (
                    <div
                      key={jadwal.id}
                      className="flex flex-col gap-1"
                    >
                      <p className="font-medium">
                        {jadwal.mataKuliah}
                      </p>

                      <p className="text-gray-500">
                        {jadwal.kelas}
                      </p>

                      <p className="text-gray-500">
                        {formatTanggal(jadwal.tanggal)} ·{" "}
                        {jadwal.jamMulai} - {jadwal.jamSelesai}
                      </p>
                      <p className="text-gray-500">
                        {jadwal.lokasi}
                      </p>
                    </div>
                  ))}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">
                Kandidat Pengawas Pengganti
              </label>

              <Select
                value={selectedPengawas}
                onValueChange={(value) =>
                  setSelectedPengawas(value ?? "")
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih kandidat pengawas" />
                </SelectTrigger>

                <SelectContent>
                  {dosen.map((pengawas) => (
                    <SelectItem
                      key={pengawas.id}
                      value={String(pengawas.id)}
                    >
                      {pengawas.nama}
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
              onClick={() => setIsModalOpen(false)}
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
