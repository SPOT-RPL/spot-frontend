import Card from "@/components/card/Card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatTanggalPresentasi,
  TUGAS_BESAR_BADGE_MAP,
} from "@/lib/adminActivityFormat";
import { fetchPresentationSchedules } from "@/services/Admin/statisticService";
import type {
  AdminPresentationScheduleItem,
  StatusTugasBesar,
} from "@/types/Admin/statistics";
import { ArrowLeft, Check, Filter, RotateCcw, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";

type StatusFilter = "Semua Status" | StatusTugasBesar;

const STATUS_OPTIONS: Array<{
  value: StatusFilter;
  dotClassName: string;
}> = [
  { value: "Semua Status", dotClassName: "bg-gray-400" },
  { value: "Pendaftaran", dotClassName: "bg-yellow-500" },
  { value: "Penjadwalan", dotClassName: "bg-blue-500" },
  { value: "Presentasi", dotClassName: "bg-indigo-500" },
  { value: "Selesai", dotClassName: "bg-green-500" },
];

export default function AdminJadwalPresentasi() {
  const [schedules, setSchedules] = useState<AdminPresentationScheduleItem[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] =
    useState<StatusFilter>("Semua Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const loadSchedules = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const data = await fetchPresentationSchedules(true);
      setSchedules(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat jadwal presentasi",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSchedules();
  }, [loadSchedules]);

  const statusCounts = useMemo(() => {
    return {
      "Semua Status": schedules.length,
      Pendaftaran: schedules.filter(
        (s) => s.kelompok.tugasBesar.status_tugas_besar === "Pendaftaran",
      ).length,
      Penjadwalan: schedules.filter(
        (s) => s.kelompok.tugasBesar.status_tugas_besar === "Penjadwalan",
      ).length,
      Presentasi: schedules.filter(
        (s) => s.kelompok.tugasBesar.status_tugas_besar === "Presentasi",
      ).length,
      Selesai: schedules.filter(
        (s) => s.kelompok.tugasBesar.status_tugas_besar === "Selesai",
      ).length,
    };
  }, [schedules]);

  const filteredSchedules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return schedules.filter((item) => {
      const status = item.kelompok.tugasBesar.status_tugas_besar;
      const matchesStatus =
        selectedStatus === "Semua Status" || status === selectedStatus;

      if (!matchesStatus) return false;
      if (!query) return true;

      return [
        item.kelompok.tugasBesar.kelas.matakuliah.nama_mk,
        item.kelompok.tugasBesar.kelas.matakuliah.kode_mk,
        item.kelompok.tugasBesar.kelas.nama_kelas,
        item.kelompok.tugasBesar.kelas.dosen.pengguna.nama_lengkap,
        item.ruangan?.nama_ruangan,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [schedules, searchQuery, selectedStatus]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSchedules.length / itemsPerPage),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedSchedules = filteredSchedules.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage,
  );

  return (
    <div className="px-8 py-12 w-full flex flex-col gap-6">
      <div className="flex items-center gap-2 text-xs">
        <Link
          to="/admin"
          className="text-gray-500 hover:text-[#4D77D7] transition-colors"
        >
          Dashboard
        </Link>
        <span className="text-[#CBD5E1]">/</span>
        <span className="text-[#334155] font-medium">Jadwal Presentasi</span>
      </div>

      <header className="flex items-center justify-between w-full gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#CBD5E1]/60 text-secondary-foreground hover:bg-[#CBD5E1]/40 transition-colors"
            aria-label="Kembali ke Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold">Jadwal Presentasi</h1>
            <p className="font-semibold text-sm text-gray-400">
              Daftar seluruh jadwal presentasi tugas besar yang terdaftar
            </p>
          </div>
        </div>
      </header>

      <section className="flex min-h-0 overflow-hidden">
        <Card className="flex w-full">
          <Card.Header>
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              />
              <Input
                className="pl-9 bg-white/70 border border-[#E2E8F0] rounded-xl w-72 h-9 text-xs placeholder:text-[#94A3B8]"
                placeholder="Cari mata kuliah, dosen, atau ruangan"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    variant="secondary"
                    className="h-9 px-4 rounded-xl flex items-center gap-2 border border-[#E2E8F0]"
                  >
                    <Filter size={16} className="text-[#1E293B]" />
                    <span className="text-[#1E293B] font-bold text-xs">
                      Filter
                    </span>
                  </Button>
                }
              />
              <PopoverContent align="end">
                <PopoverHeader className="flex flex-row justify-between items-center">
                  <div>
                    <PopoverTitle>Filter Status</PopoverTitle>
                    <PopoverDescription>
                      Pilih status tugas besar
                    </PopoverDescription>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setSelectedStatus("Semua Status");
                      setCurrentPage(1);
                    }}
                    className="font-bold text-xs text-[#4D77D7] uppercase tracking-widest"
                  >
                    RESET
                  </Button>
                </PopoverHeader>
                <div className="w-full bg-gray-200 h-px rounded-sm my-1" />
                <div className="flex w-full gap-0.5 flex-col">
                  {STATUS_OPTIONS.map((option) => {
                    const isSelected = selectedStatus === option.value;
                    return (
                      <Button
                        key={option.value}
                        variant="ghost"
                        onClick={() => {
                          setSelectedStatus(option.value);
                          setCurrentPage(1);
                        }}
                        className={`${
                          isSelected
                            ? "bg-gray-200/50"
                            : "bg-gray-200/20 hover:bg-gray-300/30"
                        } w-full flex px-2.5 py-2 justify-between`}
                      >
                        <div className="flex flex-row items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-sm ${option.dotClassName}`}
                          />
                          <div className="font-semibold text-xs text-gray-800">
                            {option.value}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">
                            {statusCounts[option.value]}
                          </span>
                          {isSelected && <Check size={16} color="#2563EB" />}
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>
          </Card.Header>

          <Card.Content>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-t border-b border-[#F1F5F9] hover:bg-transparent">
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      Mata Kuliah
                    </TableHead>
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      Dosen Pengampu
                    </TableHead>
                    <TableHead className="py-4 px-6 text-center font-semibold text-xs text-[#64748B]">
                      Ruangan
                    </TableHead>
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      Tanggal & Jam
                    </TableHead>
                    <TableHead className="py-4 px-6 text-center font-semibold text-xs text-[#64748B]">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-12 text-center text-sm text-gray-400"
                      >
                        Memuat jadwal presentasi...
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <span className="text-sm text-red-500">{error}</span>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={loadSchedules}
                            className="h-8 text-xs"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Coba Lagi
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : paginatedSchedules.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-12 text-center text-sm text-gray-400"
                      >
                        Belum ada jadwal presentasi yang tersedia.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedSchedules.map((jadwal, idx) => {
                      const status =
                        jadwal.kelompok.tugasBesar.status_tugas_besar;
                      const statusStyle = TUGAS_BESAR_BADGE_MAP[status];
                      const kelas = jadwal.kelompok.tugasBesar.kelas;

                      return (
                        <TableRow
                          key={jadwal.id_jadwal ?? idx}
                          className="border-b border-[#F1F5F9] last:border-0"
                        >
                          <TableCell className="py-4 px-6">
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-[#1E293B]">
                                {kelas.matakuliah.nama_mk}
                              </span>
                              <span className="text-xs text-[#64748B]">
                                {kelas.matakuliah.kode_mk
                                  ? `${kelas.matakuliah.kode_mk} · `
                                  : ""}
                                Kelas {kelas.nama_kelas}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-6 text-sm text-[#334155]">
                            {kelas.dosen.pengguna.nama_lengkap}
                          </TableCell>
                          <TableCell className="py-4 px-6 text-center text-sm text-[#475569]">
                            {jadwal.ruangan?.nama_ruangan || "-"}
                          </TableCell>
                          <TableCell className="py-4 px-6">
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-[#1E293B]">
                                {formatTanggalPresentasi(jadwal.tanggal)}
                              </span>
                              <span className="text-xs text-[#64748B]">
                                {jadwal.jam_mulai} - {jadwal.jam_selesai} WIB
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-6 text-center">
                            <Badge variant={statusStyle.badge}>
                              {status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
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
                  </SelectGroup>
                </SelectContent>
              </Select>
              <span className="whitespace-nowrap">
                dari {filteredSchedules.length} data
              </span>
            </div>

            <Pagination className="mx-0 w-fit">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage((p) => Math.max(1, p - 1));
                    }}
                    className={
                      safePage === 1
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href="#"
                        isActive={page === safePage}
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(page);
                        }}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ),
                )}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                    }}
                    className={
                      safePage === totalPages
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </Card.Footer>
        </Card>
      </section>
    </div>
  );
}
