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
  Select,
  SelectContent,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  addMataKuliah,
  fetchMataKuliah,
  importMataKuliahFile,
} from "@/services/Admin/mataKuliahService";
import type {
  AddMataKuliahPayload,
  HariType,
  MataKuliahResponse,
} from "@/types/Admin/matakuliah";
import {
  BookOpen,
  CheckIcon,
  ChevronsUpDown,
  Download,
  FilePlus,
  FileText,
  PlusIcon,
  Search,
  SquarePen,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";

const MAX_IMPORT_FILE_SIZE = 10 * 1024 * 1024;
const HARI_OPTIONS: HariType[] = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

const INITIAL_FORM: AddMataKuliahPayload = {
  kode_mk: "",
  nama_mk: "",
  nama_kelas: "",
  nidn: "",
  id_ruangan: "",
  hari: "Senin",
  jam_mulai: "",
  jam_akhir: "",
};

type CourseSortField = "matakuliah" | "dosen" | "waktu";

export default function ManajemenMataKuliah() {
  const [dataMataKuliah, setDataMataKuliah] = useState<MataKuliahResponse[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState<AddMataKuliahPayload>(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState("input_manual");

  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<CourseSortField | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const loadDataMataKuliah = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const data = await fetchMataKuliah();
      setDataMataKuliah(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetchMataKuliah()
      .then((data) => {
        if (!active) return;
        setDataMataKuliah(data);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Gagal memuat data");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredMataKuliah = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return dataMataKuliah;

    return dataMataKuliah.filter((item) =>
      [
        item.kode_mk,
        item.nama_mk,
        item.nama_kelas,
        item.nama_dosen,
        item.nidn,
        ...item.jadwalList.map(
          (j) => `${j.hari} ${j.jam_mulai} ${j.jam_akhir}`,
        ),
      ].some((val) => val.toLowerCase().includes(query)),
    );
  }, [dataMataKuliah, searchQuery]);

  const sortedMataKuliah = useMemo(() => {
    if (!sortField) return filteredMataKuliah;

    return [...filteredMataKuliah].sort((a, b) => {
      let valA = "";
      let valB = "";

      if (sortField === "matakuliah") {
        valA = a.nama_mk.toLowerCase();
        valB = b.nama_mk.toLowerCase();
      } else if (sortField === "dosen") {
        valA = a.nama_dosen.toLowerCase();
        valB = b.nama_dosen.toLowerCase();
      } else if (sortField === "waktu") {
        const firstA = a.jadwalList[0];
        const firstB = b.jadwalList[0];
        valA = firstA ? `${firstA.hari} ${firstA.jam_mulai}`.toLowerCase() : "";
        valB = firstB ? `${firstB.hari} ${firstB.jam_mulai}`.toLowerCase() : "";
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredMataKuliah, sortField, sortOrder]);

  const handleSort = (field: CourseSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setFile(null);
    setActiveTab("input_manual");
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (activeTab === "import_file") {
      if (!file) {
        setFormError("Pilih file yang ingin diimpor terlebih dahulu.");
        return;
      }

      try {
        setIsSubmitting(true);
        await importMataKuliahFile(file);
        resetForm();
        setOpen(false);
        await loadDataMataKuliah();
      } catch (err) {
        setFormError(
          err instanceof Error ? err.message : "Tidak dapat mengimpor data.",
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const roomId = Number(formData.id_ruangan);
    if (
      !formData.kode_mk.trim() ||
      !formData.nama_mk.trim() ||
      !formData.nama_kelas.trim() ||
      !formData.nidn.trim() ||
      !formData.id_ruangan.trim() ||
      !formData.jam_mulai.trim() ||
      !formData.jam_akhir.trim()
    ) {
      setFormError("Semua field wajib diisi.");
      return;
    }

    if (!Number.isInteger(roomId) || roomId <= 0) {
      setFormError("ID Ruangan harus berupa angka positif.");
      return;
    }

    if (formData.jam_mulai >= formData.jam_akhir) {
      setFormError("Jam akhir harus lebih besar dari jam mulai.");
      return;
    }

    try {
      setIsSubmitting(true);
      await addMataKuliah({
        kode_mk: formData.kode_mk.trim(),
        nama_mk: formData.nama_mk.trim(),
        nama_kelas: formData.nama_kelas.trim(),
        nidn: formData.nidn.trim(),
        id_ruangan: String(roomId),
        hari: formData.hari,
        jam_mulai: formData.jam_mulai.trim(),
        jam_akhir: formData.jam_akhir.trim(),
      });

      resetForm();
      setOpen(false);
      await loadDataMataKuliah();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Tidak dapat menyimpan data.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="px-8 py-12 w-full flex flex-col gap-6">
      <header className="flex items-center justify-between w-full">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">Manajemen Mata Kuliah</h1>
          <p className="font-semibold text-sm text-gray-400">
            Konfigurasi dan pantau Mata Kuliah
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(isOpen) => {
            setOpen(isOpen);
            if (!isOpen) resetForm();
          }}
        >
          <DialogTrigger
            render={
              <Button variant="third">
                <PlusIcon size={4} /> Tambah Mata Kuliah
              </Button>
            }
          />
          <DialogContent>
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Tambah Mata Kuliah</DialogTitle>
                <DialogDescription>
                  Tambahkan data mata kuliah baru ke SPOT, secara Manual atau
                  melalui Impor File CSV dan Excel.
                </DialogDescription>
              </DialogHeader>

              <Tabs
                value={activeTab}
                onValueChange={(value) => {
                  setActiveTab(value);
                  setFormError(null);
                  if (value !== "import_file") setFile(null);
                }}
                className="w-full"
              >
                <TabsList className="w-full">
                  <TabsTrigger
                    value="input_manual"
                    className="flex items-center gap-2.5 data-active:[&_svg]:text-[#4D77D7]"
                  >
                    <BookOpen />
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
                    <div className="grid grid-cols-2 gap-3">
                      <Field>
                        <Label className="text-[#334155] text-xs font-bold">
                          KODE MATA KULIAH
                          <span className="text-[#EF4444]">*</span>
                        </Label>
                        <Input
                          id="kode_mk"
                          name="kode_mk"
                          value={formData.kode_mk}
                          onChange={handleChange}
                          placeholder="Contoh: IF101"
                          className="h-9"
                          required
                          disabled={isSubmitting}
                        />
                      </Field>
                      <Field>
                        <Label className="text-[#334155] text-xs font-bold">
                          KELAS<span className="text-[#EF4444]">*</span>
                        </Label>
                        <Input
                          id="nama_kelas"
                          name="nama_kelas"
                          value={formData.nama_kelas}
                          onChange={handleChange}
                          placeholder="Contoh: A"
                          className="h-9"
                          required
                          disabled={isSubmitting}
                        />
                      </Field>
                    </div>

                    <Field>
                      <Label className="text-[#334155] text-xs font-bold">
                        NAMA MATA KULIAH
                        <span className="text-[#EF4444]">*</span>
                      </Label>
                      <Input
                        id="nama_mk"
                        name="nama_mk"
                        value={formData.nama_mk}
                        onChange={handleChange}
                        placeholder="Contoh: Rekayasa Perangkat Lunak"
                        className="h-9"
                        required
                        disabled={isSubmitting}
                      />
                    </Field>

                    <div className="grid grid-cols-2 gap-3">
                      <Field>
                        <Label className="text-[#334155] text-xs font-bold">
                          NIDN DOSEN<span className="text-[#EF4444]">*</span>
                        </Label>
                        <Input
                          id="nidn"
                          name="nidn"
                          value={formData.nidn}
                          onChange={handleChange}
                          placeholder="Contoh: 2000618001"
                          className="h-9"
                          required
                          disabled={isSubmitting}
                        />
                      </Field>
                      <Field>
                        <Label className="text-[#334155] text-xs font-bold">
                          ID RUANGAN<span className="text-[#EF4444]">*</span>
                        </Label>
                        <Input
                          id="id_ruangan"
                          name="id_ruangan"
                          type="number"
                          min={1}
                          value={formData.id_ruangan}
                          onChange={handleChange}
                          placeholder="Contoh: 1"
                          className="h-9"
                          required
                          disabled={isSubmitting}
                        />
                      </Field>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <Field>
                        <Label className="text-[#334155] text-xs font-bold">
                          HARI<span className="text-[#EF4444]">*</span>
                        </Label>
                        <Select
                          value={formData.hari}
                          onValueChange={(value) => {
                            if (value) {
                              setFormData((prev) => ({
                                ...prev,
                                hari: value as HariType,
                              }));
                            }
                          }}
                          disabled={isSubmitting}
                        >
                          <SelectTrigger className="w-full h-9">
                            <SelectValue placeholder="Pilih Hari">
                              {formData.hari}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {HARI_OPTIONS.map((hari) => (
                              <SelectItem key={hari} value={hari}>
                                {hari}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field>
                        <Label className="text-[#334155] text-xs font-bold">
                          JAM MULAI<span className="text-[#EF4444]">*</span>
                        </Label>
                        <Input
                          id="jam_mulai"
                          name="jam_mulai"
                          type="time"
                          value={formData.jam_mulai}
                          onChange={handleChange}
                          className="h-9"
                          required
                          disabled={isSubmitting}
                        />
                      </Field>
                      <Field>
                        <Label className="text-[#334155] text-xs font-bold">
                          JAM AKHIR<span className="text-[#EF4444]">*</span>
                        </Label>
                        <Input
                          id="jam_akhir"
                          name="jam_akhir"
                          type="time"
                          value={formData.jam_akhir}
                          onChange={handleChange}
                          className="h-9"
                          required
                          disabled={isSubmitting}
                        />
                      </Field>
                    </div>
                  </FieldGroup>
                </TabsContent>

                <TabsContent value="import_file">
                  <div className="mt-4">
                    <AnimatedFileUpload
                      multiple={false}
                      maxSize={MAX_IMPORT_FILE_SIZE}
                      accept=".xlsx, .xls, .csv"
                      autoUpload={false}
                      onFilesSelected={(files) => {
                        const selected = files[0];
                        setFile(
                          selected && selected.size <= MAX_IMPORT_FILE_SIZE
                            ? selected
                            : null,
                        );
                      }}
                      onFileRemove={() => setFile(null)}
                    />
                    <div className="bg-[#94A3B8]/10 w-full h-12 mt-5 border border-[#E2E8F0] rounded-xl flex items-center px-4 justify-between">
                      <div className="flex items-center gap-1.5 font-medium text-xs text-[#6B7280]">
                        <FileText size={20} color="#379E71" /> Belum memiliki
                        template format Data SPOT?
                      </div>
                      <Button
                        variant="ghost"
                        type="button"
                        className="flex items-end gap-1.5 font-semibold text-xs text-[#4D77D7]"
                      >
                        <a
                          href="/templates/MataKuliah.xlsx"
                          download="tambah-mata-kuliah.xlsx"
                        >
                          <Download size={16} color="#4D77D7" />
                        </a>
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              {formError && (
                <p className="mt-3 text-xs font-medium text-[#EF4444]">
                  {formError}
                </p>
              )}

              <DialogFooter className="mt-3.5">
                <DialogClose
                  render={
                    <Button
                      variant="outline"
                      className="text-[#475569]"
                      disabled={isSubmitting}
                    >
                      Cancel
                    </Button>
                  }
                />
                <Button
                  type="submit"
                  variant="primary"
                  className="flex items-center gap-1.5"
                  disabled={isSubmitting}
                >
                  <CheckIcon size={16} className="translate-y-0.5" />
                  {isSubmitting ? "Menyimpan..." : "Simpan Data"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <section className="flex min-h-0 overflow-hidden">
        <Card className="w-full">
          <Card.Header className="flex justify-between items-center">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              />
              <Input
                className="pl-9 bg-white/70 border border-[#E2E8F0] rounded-xl w-72 h-9 text-xs placeholder:text-[#94A3B8]"
                placeholder="Cari Mata Kuliah"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </Card.Header>

          <Card.Content>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-t border-b border-[#F1F5F9] hover:bg-transparent">
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      <button
                        type="button"
                        onClick={() => handleSort("matakuliah")}
                        className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                      >
                        Mata Kuliah
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </button>
                    </TableHead>
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      <button
                        type="button"
                        onClick={() => handleSort("dosen")}
                        className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                      >
                        Dosen Pengampu
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </button>
                    </TableHead>
                    <TableHead className="py-4 px-6 text-center font-semibold text-xs text-[#64748B]">
                      <button
                        type="button"
                        onClick={() => handleSort("waktu")}
                        className="inline-flex items-center justify-center gap-1.5 cursor-pointer select-none"
                      >
                        Keterangan Waktu
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </button>
                    </TableHead>
                    <TableHead className="py-4 px-6 text-center font-semibold text-xs text-[#64748B]">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="py-12 text-center text-sm text-gray-400"
                      >
                        Memuat data mata kuliah...
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="py-12 text-center text-sm text-red-500"
                      >
                        {error}
                      </TableCell>
                    </TableRow>
                  ) : sortedMataKuliah.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="py-12 text-center text-sm text-gray-400"
                      >
                        Data Mata Kuliah tidak ditemukan.
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedMataKuliah.map((item) => (
                      <TableRow
                        key={item.id}
                        className="border-b border-[#F1F5F9] hover:bg-slate-50/50"
                      >
                        <TableCell className="py-5 px-6 text-left">
                          <div className="flex flex-col">
                            <span className="font-semibold text-sm text-[#1E293B]">
                              {item.nama_mk}
                            </span>
                            <span className="text-xs text-[#64748B]">
                              {item.kode_mk} &bull; Kelas {item.nama_kelas}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5 px-6 text-left">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-[#1E293B]">
                              {item.nama_dosen}
                            </span>
                            <span className="text-xs text-[#64748B]">
                              NIDN: {item.nidn || "-"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5 px-6 text-center">
                          {item.jadwalList.length > 0 ? (
                            <div className="flex flex-wrap items-center justify-center gap-1.5">
                              {item.jadwalList.map((jadwal, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-medium text-[#334155] whitespace-nowrap"
                                >
                                  {jadwal.hari}, {jadwal.jam_mulai} -{" "}
                                  {jadwal.jam_akhir}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-[#94A3B8]">-</span>
                          )}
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
                    ))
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
