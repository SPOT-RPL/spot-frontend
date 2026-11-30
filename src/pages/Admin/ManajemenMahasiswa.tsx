import Card from "@/components/card/Card";
import { AnimatedFileUpload } from "@/components/ui/animated-file-upload";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { fetchMahasiswa } from "@/services/Admin/mahasiswaService";
import type { MahasiswaResponse } from "@/types/Admin/mahasiswa";
import {
  Check,
  CheckIcon,
  ChevronsUpDown,
  Download,
  FilePlus,
  FileText,
  Filter,
  PlusIcon,
  Search,
  SquarePen,
  UserPlus,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export default function ManajemenMahasiswa() {
  const [dataMahasiswa, setDataMahasiswa] = useState<MahasiswaResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("Semua Status");
  const [sortField, setSortField] = useState<
    "nama" | "email" | "waktu" | "status" | null
  >(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    const loadDataMahasiswa = async () => {
      try {
        setIsLoading(true);
        const data = await fetchMahasiswa();
        setDataMahasiswa(data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Gagal memuat data");
      } finally {
        setIsLoading(false);
      }
    };

    loadDataMahasiswa();
  }, []);

  const jumlahSemua = dataMahasiswa.length;
  const jumlahAktif = dataMahasiswa.filter(
    (item) => item.status.toLowerCase() === "aktif",
  ).length;
  const jumlahTidakAktif = dataMahasiswa.filter(
    (item) => item.status.toLowerCase() !== "aktif",
  ).length;

  const handleSort = (field: "nama" | "email" | "waktu" | "status") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const filteredMahasiswa = useMemo(() => {
    return dataMahasiswa.filter((mahasiswa) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        mahasiswa.nama_lengkap.toLowerCase().includes(query) ||
        mahasiswa.email.toLowerCase().includes(query) ||
        (mahasiswa.npm ? mahasiswa.npm.toLowerCase().includes(query) : false);

      const matchesStatus =
        selectedStatus === "Semua Status" ||
        mahasiswa.status.toLowerCase() === selectedStatus.toLowerCase() ||
        (selectedStatus === "Aktif" &&
          (mahasiswa.status.toLowerCase() === "aktif" ||
            mahasiswa.status.toLowerCase() === "active")) ||
        (selectedStatus === "Tidak Aktif" &&
          (mahasiswa.status.toLowerCase() === "tidak aktif" ||
            mahasiswa.status.toLowerCase() === "inactive" ||
            mahasiswa.status.toLowerCase() === "suspended"));

      return matchesSearch && matchesStatus;
    });
  }, [dataMahasiswa, searchQuery, selectedStatus]);

  const sortedMahasiswa = useMemo(() => {
    if (!sortField) return filteredMahasiswa;

    return [...filteredMahasiswa].sort((a, b) => {
      let valA = "";
      let valB = "";

      if (sortField === "nama") {
        valA = a.nama_lengkap.toLowerCase();
        valB = b.nama_lengkap.toLowerCase();
      } else if (sortField === "email") {
        valA = a.email.toLowerCase();
        valB = b.email.toLowerCase();
      } else if (sortField === "waktu") {
        valA = a.timeStamp || "";
        valB = b.timeStamp || "";
      } else if (sortField === "status") {
        valA = a.status.toLowerCase();
        valB = b.status.toLowerCase();
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredMahasiswa, sortField, sortOrder]);

  const formatTimestamp = (dateString?: string) => {
    if (!dateString) return { date: "-", time: "" };
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return { date: dateString, time: "" };

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");

    return {
      date: `${day}-${month}-${year},`,
      time: `${hours}.${minutes}`,
    };
  };

  const getStatusBadge = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s === "aktif" || s === "active") {
      return {
        label: "Active",
        className: "bg-[#ECFDF5] text-[#10B981] border-[#A7F3D0]",
        dotClassName: "bg-[#10B981]",
      };
    }
    if (s === "suspended") {
      return {
        label: "Suspended",
        className: "bg-[#FEF2F2] text-[#EF4444] border-[#FECACA]",
        dotClassName: "bg-[#EF4444]",
      };
    }
    return {
      label: "Inactive",
      className: "bg-[#F1F5F9] text-[#64748B] border-[#CBD5E1]",
      dotClassName: "bg-[#94A3B8]",
    };
  };

  return (
    <div className="px-8 py-12 w-full flex flex-col gap-6">
      <header className="flex items-center justify-between w-full">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">Manajemen Akun Mahasiswa</h1>
          <p className="font-semibold text-sm text-gray-400">
            Konfigurasi dan pantau Akun Mahasiswa
          </p>
        </div>
        <Dialog>
          <form>
            <DialogTrigger
              render={
                <Button variant="third">
                  <PlusIcon size={4} /> Tambah Akun
                </Button>
              }
            />
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Tambah Akun Mahasiswa</DialogTitle>
                <DialogDescription>
                  Tambahkan data mahasiswa baru ke SPOT, secara Manual atau
                  melalui Impor File CSV dan Excel.
                </DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="w-full">
                  <TabsTrigger
                    value="input_manual"
                    className="flex items-center gap-2.5 data-active:[&_svg]:text-[#4D77D7]"
                  >
                    <UserPlus />
                    Input Manual
                  </TabsTrigger>
                  <TabsTrigger
                    value="import_file"
                    className="flex items-center gap-2.5 data-active:[&_svg]:text-[#4D77D7]"
                  >
                    <FilePlus />
                    Import File
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="input_manual">
                  <FieldGroup className="mt-4">
                    <Field>
                      <Label className="text-[#334155] text-xs font-bold">
                        NAMA LENGKAP<span className="text-[#EF4444]">*</span>
                      </Label>
                      <Input
                        id="name-1"
                        name="name"
                        placeholder="Contoh: Kumara Ivan"
                        className="h-9"
                      />
                    </Field>
                    <Field>
                      <Label className="text-[#334155] text-xs font-bold">
                        NPM<span className="text-[#EF4444]">*</span>
                      </Label>
                      <Input
                        id="npm-1"
                        name="npm"
                        placeholder="Contoh: 6182401018"
                        className="h-9"
                      />
                    </Field>
                    <Field>
                      <Label className="text-[#334155] text-xs font-bold">
                        EMAIL MAHASISWA<span className="text-[#EF4444]">*</span>
                      </Label>
                      <Input
                        id="email-1"
                        name="email"
                        placeholder="Contoh: Kumara Ivan"
                        className="h-9"
                      />
                    </Field>
                  </FieldGroup>
                </TabsContent>
                <TabsContent value="import_file">
                  <div className="mt-4">
                    <AnimatedFileUpload
                      maxSize={10 * 1024 * 1024}
                      accept=".xlsx"
                      onFilesSelected={(files) =>
                        console.log("Selected:", files)
                      }
                      onUploadComplete={(file) =>
                        console.log("Uploaded:", file.name)
                      }
                    />
                    <div className="bg-[#94A3B8]/10 w-full h-12 mt-5 border border-[#E2E8F0] rounded-xl flex items-center px-4 justify-between">
                      <div className="flex items-center gap-1.5 font-medium text-xs text-[#6B7280]">
                        <FileText size={20} color="#379E71" /> Belum memiliki
                        template format Data SPOT?
                      </div>
                      <div className="flex items-end gap-1.5 font-semibold text-xs text-[#4D77D7]">
                        <Download size={16} color="#4D77D7" /> Template
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <DialogFooter className="mt-3.5">
                <DialogClose
                  render={
                    <Button variant="outline" className="text-[#475569]">
                      Cancel
                    </Button>
                  }
                />
                <Button
                  type="submit"
                  variant="primary"
                  className="flex items-center gap-1.5"
                >
                  <CheckIcon size={16} className="translate-y-0.5" />
                  Simpan Data
                </Button>
              </DialogFooter>
            </DialogContent>
          </form>
        </Dialog>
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
                placeholder="Cari Mahasiswa"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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
                      Pilih Status Mahasiswa
                    </PopoverDescription>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedStatus("Semua Status")}
                    className="font-bold text-xs text-[#4D77D7] uppercase tracking-widest"
                  >
                    RESET
                  </Button>
                </PopoverHeader>
                <div className="w-full bg-gray-200 h-px rounded-sm my-1"></div>
                <div className="flex w-full gap-0.5 flex-col">
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedStatus("Semua Status")}
                    className={`${
                      selectedStatus === "Semua Status"
                        ? "bg-gray-200/50"
                        : "bg-gray-200/20 hover:bg-gray-300/30"
                    } w-full flex px-2.5 py-2 justify-between`}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <div className="w-2 h-2 rounded-sm bg-gray-400"></div>
                      <div className="font-semibold text-xs text-gray-900">
                        Semua Status
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">
                        {jumlahSemua}
                      </span>
                      {selectedStatus === "Semua Status" && (
                        <Check size={16} color="#2563EB" />
                      )}
                    </div>
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedStatus("Aktif")}
                    className={`${
                      selectedStatus === "Aktif"
                        ? "bg-gray-200/50"
                        : "bg-gray-200/20 hover:bg-gray-300/30"
                    } w-full flex px-2.5 py-2 justify-between`}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <div className="w-2 h-2 rounded-sm bg-green-500"></div>
                      <div className="font-semibold text-xs text-gray-700">
                        Aktif
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">
                        {jumlahAktif}
                      </span>
                      {selectedStatus === "Aktif" && (
                        <Check size={16} color="#2563EB" />
                      )}
                    </div>
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedStatus("Tidak Aktif")}
                    className={`${
                      selectedStatus === "Tidak Aktif"
                        ? "bg-gray-200/50"
                        : "bg-gray-200/20 hover:bg-gray-300/30"
                    } w-full flex px-2.5 py-2 justify-between`}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <div className="w-2 h-2 rounded-sm bg-red-500"></div>
                      <div className="font-semibold text-xs text-gray-700">
                        Tidak Aktif
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">
                        {jumlahTidakAktif}
                      </span>
                      {selectedStatus === "Tidak Aktif" && (
                        <Check size={16} color="#2563EB" />
                      )}
                    </div>
                  </Button>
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
                      <button
                        type="button"
                        onClick={() => handleSort("nama")}
                        className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                      >
                        Nama
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </button>
                    </TableHead>
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      <button
                        type="button"
                        onClick={() => handleSort("email")}
                        className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                      >
                        Email
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </button>
                    </TableHead>
                    <TableHead className="py-4 px-6 text-center font-semibold text-xs text-[#64748B]">
                      <button
                        type="button"
                        onClick={() => handleSort("waktu")}
                        className="inline-flex items-center justify-center gap-1.5 cursor-pointer select-none"
                      >
                        Waktu Pembuatan
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </button>
                    </TableHead>
                    <TableHead className="py-4 px-6 text-center font-semibold text-xs text-[#64748B]">
                      <button
                        type="button"
                        onClick={() => handleSort("status")}
                        className="inline-flex items-center justify-center gap-1.5 cursor-pointer select-none"
                      >
                        Status
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </button>
                    </TableHead>
                    <TableHead className="py-4 px-6 text-center font-semibold text-xs text-[#64748B]">
                      <div className="inline-flex items-center justify-center gap-1.5 select-none">
                        Action
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </div>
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
                        Memuat data mahasiswa...
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-12 text-center text-sm text-red-500"
                      >
                        {error}
                      </TableCell>
                    </TableRow>
                  ) : sortedMahasiswa.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-12 text-center text-sm text-gray-400"
                      >
                        Data mahasiswa tidak ditemukan.
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedMahasiswa.map((mahasiswa) => {
                      const formatted = formatTimestamp(mahasiswa.timeStamp);
                      const badge = getStatusBadge(mahasiswa.status);

                      return (
                        <TableRow
                          key={mahasiswa.id || mahasiswa.email}
                          className="border-b border-[#F1F5F9] hover:bg-slate-50/50"
                        >
                          <TableCell className="py-5 px-6 font-semibold text-sm text-[#1E293B]">
                            {mahasiswa.nama_lengkap}
                          </TableCell>
                          <TableCell className="py-5 px-6 text-sm text-[#64748B]">
                            {mahasiswa.email}
                          </TableCell>
                          <TableCell className="py-5 px-6 text-center">
                            <div className="flex flex-col items-center justify-center text-xs text-[#64748B] leading-tight">
                              <span>{formatted.date}</span>
                              <span>{formatted.time}</span>
                            </div>
                          </TableCell>
                          <TableCell className="py-5 px-6 text-center">
                            <div className="flex justify-center">
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border",
                                  badge.className,
                                )}
                              >
                                <span
                                  className={cn(
                                    "w-1.5 h-1.5 rounded-full",
                                    badge.dotClassName,
                                  )}
                                />
                                {badge.label}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-5 px-6 text-center">
                            <div className="flex justify-center">
                              <button
                                type="button"
                                className="text-[#94A3B8] hover:text-[#4D77D7] transition-colors cursor-pointer"
                              >
                                <SquarePen size={18} />
                              </button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </Card.Content>
        </Card>
      </section>
    </div>
  );
}
