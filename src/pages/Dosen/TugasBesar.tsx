import Card from "@/components/card/Card";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import {
  Check,
  Search,
  CalendarDays,
  Users,
  Filter,
  PlusIcon,
} from "lucide-react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  fetchTugasBesarDosen,
  deleteTugasBesarDosen,
} from "@/services/Dosen/projects";
import type { TugasBesarDosenCard } from "@/types/Dosen/dosen";

export default function DosenKelolaTubes() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("Semua Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(100);
  const [dataTugasBesar, setDataTugasBesar] = useState<TugasBesarDosenCard[]>(
    [],
  );
  const [deletingProjectId, setDeletingProjectId] = useState<number | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTugasBesarDosen()
      .then(setDataTugasBesar)
      .catch((error: unknown) =>
        setError(
          error instanceof Error
            ? error.message
            : "Gagal mengambil data tugas besar",
        ),
      )
      .finally(() => setIsLoading(false));
  }, []);

  const filteredTugasBesar = dataTugasBesar.filter((tugas) => {
    const matchesSearch = `${tugas.title} ${tugas.description}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchedStatus =
      selectedStatus === "Semua Status" || tugas.status === selectedStatus;
    return matchesSearch && matchedStatus;
  });

  const jumlahPendaftaran = dataTugasBesar.filter(
    (tugas) => tugas.status === "Pendaftaran",
  ).length;
  const jumlahPenjadwalan = dataTugasBesar.filter(
    (tugas) => tugas.status === "Penjadwalan",
  ).length;
  const jumlahPresentasi = dataTugasBesar.filter(
    (tugas) => tugas.status === "Presentasi",
  ).length;
  const jumlahSelesai = dataTugasBesar.filter(
    (tugas) => tugas.status === "Selesai",
  ).length;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTugasBesar.length / itemsPerPage),
  );
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentTugasBesar = filteredTugasBesar.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  //konfirmasi penghapusan tubes
  async function handleDelete(tugas: TugasBesarDosenCard) {
    if (!window.confirm(`Hapus tugas besar "${tugas.title}"?`)) return;

    setDeletingProjectId(tugas.id);
    setDeleteError("");

    try {
      await deleteTugasBesarDosen(tugas.id);
      setDataTugasBesar((current) =>
        current.filter((item) => item.id !== tugas.id),
      );
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "Gagal menghapus tugas besar",
      );
    } finally {
      setDeletingProjectId(null);
    }
  }
  return (
    <div className="px-8 py-12 w-full flex flex-col gap-6">
      <header className="flex items-center justify-between w-full">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">Kelola Tugas Besar</h1>
          <p className="font-medium text-sm text-gray-400">
            Manajemen tugas besar dan kelompok mahasiswa
          </p>
        </div>

        <Button
          variant="third"
          type="button"
          className="bg-[#4F75D9] text-white hover:bg-[#4166C5]"
          onClick={() => navigate("/dosen/tugas-besar/tambah")}
        >
          <PlusIcon size={4} /> Tambah Tugas Besar
        </Button>
      </header>

      {deleteError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {deleteError}
        </div>
      )}

      <section className="flex min-h-0 overflow-hidden">
        <Card className="w-full">
          <Card.Header className="flex justify-between items-center">
            <div className="relative w-72">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <Input
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setCurrentPage(1);
                }}
                className="bg-white/50 border border-[#E2E8F0] rounded-xl w-full h-9 pl-9"
                placeholder="Cari Tugas Besar"
              />
            </div>

            <Popover>
              <PopoverTrigger
                render={
                  <Button variant="secondary">
                    <span className="flex items-center text-[#1e1e1e] gap-2 font-bold">
                      <Filter size={15} />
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
                      Pilih Status Tugas Besar
                    </PopoverDescription>
                  </div>

                  <Button
                    variant="ghost"
                    className="font-bold text-xs text-[#4D77D7] uppercase tracking-widest"
                    onClick={() => {
                      setSelectedStatus("Semua Status");
                      setCurrentPage(1);
                    }}
                  >
                    RESET
                  </Button>
                </PopoverHeader>

                <div className="w-full bg-gray-200 h-px rounded-sm my-1"></div>
                <div className="flex w-full gap-0.5 flex-col">
                  <Button
                    variant="ghost"
                    className={`${selectedStatus === "Semua Status" ? "bg-gray-200/50" : "bg-gray-200/20 hover:bg-gray-300/30"} w-full flex px-2.5 py-2 justify-between`}
                    onClick={() => {
                      setSelectedStatus("Semua Status");
                      setCurrentPage(1);
                    }}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <div className="w-2 h-2 rounded-sm bg-gray-400"></div>
                      <div className="font-semibold text-xs text-gray-900">
                        Semua Status
                      </div>
                    </div>
                    {selectedStatus === "Semua Status" && (
                      <Check size={16} color="#2563EB" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    className={`${selectedStatus === "Pendaftaran" ? "bg-gray-200/50" : "bg-gray-200/20 hover:bg-gray-300/30"} w-full flex px-2.5 py-2 justify-between`}
                    onClick={() => {
                      setSelectedStatus("Pendaftaran");
                      setCurrentPage(1);
                    }}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <div className="w-2 h-2 rounded-sm bg-yellow-400"></div>
                      <div className="font-semibold text-xs text-gray-700">
                        Pendaftaran
                      </div>
                    </div>
                    {selectedStatus === "Pendaftaran" ? (
                      <Check size={16} color="#2563EB" />
                    ) : (
                      <div className="pr-1 text-gray-400">
                        {jumlahPendaftaran}
                      </div>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    className={`${selectedStatus === "Penjadwalan" ? "bg-gray-200/50" : "bg-gray-200/20 hover:bg-gray-300/30"} w-full flex px-2.5 py-2 justify-between`}
                    onClick={() => {
                      setSelectedStatus("Penjadwalan");
                      setCurrentPage(1);
                    }}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <div className="w-2 h-2 rounded-sm bg-blue-400"></div>
                      <div className="font-semibold text-xs text-gray-700">
                        Penjadwalan
                      </div>
                    </div>
                    {selectedStatus === "Penjadwalan" ? (
                      <Check size={16} color="#2563EB" />
                    ) : (
                      <div className="pr-1 text-gray-400">
                        {jumlahPenjadwalan}
                      </div>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    className={`${selectedStatus === "Presentasi" ? "bg-gray-200/50" : "bg-gray-200/20 hover:bg-gray-300/30"} w-full flex px-2.5 py-2 justify-between`}
                    onClick={() => {
                      setSelectedStatus("Presentasi");
                      setCurrentPage(1);
                    }}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <div className="w-2 h-2 rounded-sm bg-purple-400"></div>
                      <div className="font-semibold text-xs text-gray-700">
                        Presentasi
                      </div>
                    </div>
                    {selectedStatus === "Presentasi" ? (
                      <Check size={16} color="#2563EB" />
                    ) : (
                      <div className="pr-1 text-gray-400">
                        {jumlahPresentasi}
                      </div>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    className={`${selectedStatus === "Selesai" ? "bg-gray-200/50" : "bg-gray-200/20 hover:bg-gray-300/30"} w-full flex px-2.5 py-2 justify-between`}
                    onClick={() => {
                      setSelectedStatus("Selesai");
                      setCurrentPage(1);
                    }}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <div className="w-2 h-2 rounded-sm bg-green-400"></div>
                      <div className="font-semibold text-xs text-gray-700">
                        Selesai
                      </div>
                    </div>
                    {selectedStatus === "Selesai" ? (
                      <Check size={16} color="#2563EB" />
                    ) : (
                      <div className="pr-1 text-gray-400">{jumlahSelesai}</div>
                    )}
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </Card.Header>

          <Card.Content>
            <div className="flex flex-col divide-y divide-[#E2E8F0]">
              {isLoading ? (
                <div className="py-12 text-center text-sm text-gray-400">
                  Memuat tugas besar...
                </div>
              ) : error ? (
                <div className="py-12 text-center text-sm text-red-600">
                  {error}
                </div>
              ) : (
                currentTugasBesar.map((tugas) => (
                  <div
                    key={tugas.id}
                    className="px-5 py-5 flex items-center justify-between gap-4 min-h-[125px]"
                  >
                    <div className="flex flex-col flex-1 min-w-0 gap-3">
                      <div className="grid w-full max-w-[560px] shrink-0 grid-cols-[minmax(0,1fr)_170px] items-center gap-3">
                        <h2 className="truncate font-semibold text-base text-[#1E293B]">
                          {tugas.title}
                        </h2>

                        <Badge
                          className={`w-[170px] shrink-0 justify-center whitespace-nowrap border-0 ${
                            tugas.status === "Selesai"
                              ? "bg-green-100 text-green-700"
                              : tugas.status === "Presentasi"
                                ? "bg-purple-100 text-purple-700"
                                : tugas.status === "Penjadwalan"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 shrink-0 rounded-full ${
                              tugas.status === "Selesai"
                                ? "bg-green-500"
                                : tugas.status === "Presentasi"
                                  ? "bg-purple-500"
                                  : tugas.status === "Penjadwalan"
                                    ? "bg-blue-500"
                                    : "bg-yellow-500"
                            }`}
                          />
                          {tugas.status}
                        </Badge>
                      </div>

                      <p className="text-xs text-[#64748B]">
                        {tugas.description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3 text-xs text-[#64748B]">
                        <div className="flex items-center gap-2">
                          <CalendarDays size={16} className="shrink-0" />
                          <span>Pendaftaran : {tugas.registration}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Users size={16} className="shrink-0" />
                          <span>
                            {tugas.groups} Kelompok / {tugas.students} Mahasiswa
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      type="button"
                      onClick={() =>
                        navigate(`/dosen/tugas-besar/details/${tugas.id}`)
                      }
                      className="shrink-0 h-9 px-5 text-xs rounded-xl"
                    >
                      Kelola
                    </Button>

                    <Button
                      variant="outline"
                      type="button"
                      onClick={() => void handleDelete(tugas)}
                      disabled={deletingProjectId !== null}
                      className="shrink-0 h-9 px-5 text-xs rounded-xl bg-red-700 text-white hover:bg-red-750"
                    >
                      {deletingProjectId === tugas.id ? "Menghapus..." : "Hapus"}
                    </Button>
                  </div>
                ))
              )}

              {!isLoading && !error && filteredTugasBesar.length === 0 && (
                <div className="py-12 text-center text-sm text-gray-400">
                  Tugas besar tidak ditemukan.
                </div>
              )}
            </div>
          </Card.Content>

          <div className="flex justify-between items-center w-full pt-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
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
                <SelectTrigger className="w-20">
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
                dari {filteredTugasBesar.length} data
              </span>
            </div>

            <Pagination className="w-fit mx-0">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage((p) => Math.max(1, p - 1));
                    }}
                    className={
                      currentPage === 1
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
                        isActive={page === currentPage}
                        onClick={(e) => {
                          e.preventDefault();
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
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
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
          </div>
        </Card>
      </section>
    </div>
  );
}
