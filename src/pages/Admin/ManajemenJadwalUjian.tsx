import Card from "@/components/card/Card";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
  PopoverTrigger,
} from "@/components/ui/popover";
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
import { isAccountActive } from "@/lib/utils";
import { fetchDosen } from "@/services/Admin/dosenService";
import {
  addJadwalUjian,
  deleteJadwalUjian,
  fetchJadwalUjian,
  importJadwalUjianFile,
  updateJadwalUjian,
} from "@/services/Admin/jadwalUjianService";
import { fetchMataKuliah } from "@/services/Admin/mataKuliahService";
import { fetchRooms, type RoomOption } from "@/services/Admin/roomService";
import type { DosenResponse } from "@/types/Admin/dosen";
import type {
  JadwalUjianItem,
  JadwalUjianPayload,
} from "@/types/Admin/jadwalUjian";
import type { MataKuliahResponse } from "@/types/Admin/matakuliah";
import {
  CalendarClock,
  CheckIcon,
  ChevronsUpDown,
  Download,
  FilePlus,
  FileText,
  Pencil,
  PlusIcon,
  Search,
  SquarePen,
  Trash2,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";

const MAX_IMPORT_FILE_SIZE = 10 * 1024 * 1024;

type ExamSortField = "matakuliah" | "tanggal" | "ruangan" | "pengawas";

interface ExamFormState {
  kode_mk: string;
  id_ruangan: string;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  nidnDosenPengawas: string;
}

const INITIAL_FORM: ExamFormState = {
  kode_mk: "",
  id_ruangan: "",
  tanggal: "",
  jam_mulai: "",
  jam_selesai: "",
  nidnDosenPengawas: "",
};

function formatTanggalUjian(tanggal: string): string {
  const parsed = new Date(`${tanggal}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return tanggal || "-";
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function validateExamForm(
  form: ExamFormState,
): { error: string } | { payload: JadwalUjianPayload } {
  const kode_mk = form.kode_mk.trim();
  const nidnDosenPengawas = form.nidnDosenPengawas.trim();
  const tanggal = form.tanggal.trim();
  const jam_mulai = form.jam_mulai.trim();
  const jam_selesai = form.jam_selesai.trim();
  const roomId = Number(form.id_ruangan);

  if (
    !kode_mk ||
    !nidnDosenPengawas ||
    !form.id_ruangan.trim() ||
    !tanggal ||
    !jam_mulai ||
    !jam_selesai
  ) {
    return { error: "Semua field wajib diisi." };
  }

  if (!Number.isInteger(roomId) || roomId <= 0) {
    return { error: "ID Ruangan harus berupa angka positif." };
  }

  if (jam_mulai >= jam_selesai) {
    return { error: "Jam selesai harus lebih besar dari jam mulai." };
  }

  return {
    payload: {
      kode_mk,
      id_ruangan: roomId,
      tanggal,
      jam_mulai,
      jam_selesai,
      nidnDosenPengawas,
    },
  };
}

export default function ManajemenJadwalUjian() {
  const [schedules, setSchedules] = useState<JadwalUjianItem[]>([]);
  const [courses, setCourses] = useState<MataKuliahResponse[]>([]);
  const [lecturers, setLecturers] = useState<DosenResponse[]>([]);
  const [rooms, setRooms] = useState<RoomOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [openAdd, setOpenAdd] = useState(false);
  const [activeTab, setActiveTab] = useState("input_manual");
  const [formData, setFormData] = useState<ExamFormState>(INITIAL_FORM);
  const [file, setFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<ExamSortField | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [openPopoverId, setOpenPopoverId] = useState<number | null>(null);

  const [editingExam, setEditingExam] = useState<JadwalUjianItem | null>(null);
  const [editForm, setEditForm] = useState<ExamFormState>(INITIAL_FORM);
  const [editError, setEditError] = useState<string | null>(null);
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);

  const [deletingExam, setDeletingExam] = useState<JadwalUjianItem | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const [examList, courseList, dosenList, roomList] = await Promise.all([
        fetchJadwalUjian(),
        fetchMataKuliah().catch(() => [] as MataKuliahResponse[]),
        fetchDosen().catch(() => [] as DosenResponse[]),
        fetchRooms().catch(() => [] as RoomOption[]),
      ]);
      setSchedules(examList);
      setCourses(courseList);
      setLecturers(dosenList);
      setRooms(roomList);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchJadwalUjian(),
      fetchMataKuliah().catch(() => [] as MataKuliahResponse[]),
      fetchDosen().catch(() => [] as DosenResponse[]),
      fetchRooms().catch(() => [] as RoomOption[]),
    ])
      .then(([examList, courseList, dosenList, roomList]) => {
        if (!active) return;
        setSchedules(examList);
        setCourses(courseList);
        setLecturers(dosenList);
        setRooms(roomList);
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

  const courseOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of courses) {
      if (c.kode_mk && !map.has(c.kode_mk)) {
        map.set(c.kode_mk, c.nama_mk);
      }
    }
    return Array.from(map.entries()).map(([kode_mk, nama_mk]) => ({
      kode_mk,
      nama_mk,
    }));
  }, [courses]);

  const lecturerNameByNidn = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of lecturers) {
      const nidn = (d.nidn || "").trim();
      if (nidn) map.set(nidn, d.nama_lengkap);
    }
    return map;
  }, [lecturers]);

  const activeLecturerOptions = useMemo(
    () =>
      lecturers
        .filter((d) => (d.nidn || "").trim() && isAccountActive(d.status))
        .map((d) => ({
          nidn: (d.nidn || "").trim(),
          nama_lengkap: d.nama_lengkap,
        })),
    [lecturers],
  );

  const filteredSchedules = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return schedules;

    return schedules.filter((item) => {
      const supervisorName =
        lecturerNameByNidn.get(item.nidnDosenPengawas) || "";
      return [
        item.kode_mk,
        item.nama_mk,
        item.nama_ruangan,
        item.tanggal,
        item.jam_mulai,
        item.jam_selesai,
        item.nidnDosenPengawas,
        supervisorName,
      ].some((val) => val.toLowerCase().includes(query));
    });
  }, [schedules, searchQuery, lecturerNameByNidn]);

  const sortedSchedules = useMemo(() => {
    if (!sortField) return filteredSchedules;

    return [...filteredSchedules].sort((a, b) => {
      let valA = "";
      let valB = "";

      if (sortField === "matakuliah") {
        valA = a.nama_mk.toLowerCase();
        valB = b.nama_mk.toLowerCase();
      } else if (sortField === "tanggal") {
        valA = `${a.tanggal} ${a.jam_mulai}`;
        valB = `${b.tanggal} ${b.jam_mulai}`;
      } else if (sortField === "ruangan") {
        valA = a.nama_ruangan.toLowerCase();
        valB = b.nama_ruangan.toLowerCase();
      } else if (sortField === "pengawas") {
        valA = (
          lecturerNameByNidn.get(a.nidnDosenPengawas) || a.nidnDosenPengawas
        ).toLowerCase();
        valB = (
          lecturerNameByNidn.get(b.nidnDosenPengawas) || b.nidnDosenPengawas
        ).toLowerCase();
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredSchedules, sortField, sortOrder, lecturerNameByNidn]);

  const handleSort = (field: ExamSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const resetAddForm = () => {
    setFormData(INITIAL_FORM);
    setFile(null);
    setActiveTab("input_manual");
    setFormError(null);
  };

  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (activeTab === "import_file") {
      if (!file) {
        setFormError("Pilih file yang ingin diimpor terlebih dahulu.");
        return;
      }

      try {
        setIsSubmitting(true);
        await importJadwalUjianFile(file);
        resetAddForm();
        setOpenAdd(false);
        await loadData();
      } catch (err: unknown) {
        setFormError(
          err instanceof Error ? err.message : "Tidak dapat mengimpor data.",
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const validated = validateExamForm(formData);
    if ("error" in validated) {
      setFormError(validated.error);
      return;
    }

    try {
      setIsSubmitting(true);
      await addJadwalUjian(validated.payload);
      resetAddForm();
      setOpenAdd(false);
      await loadData();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Tidak dapat menyimpan data.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (item: JadwalUjianItem) => {
    setOpenPopoverId(null);
    setEditError(null);
    setEditingExam(item);
    setEditForm({
      kode_mk: item.kode_mk,
      id_ruangan: item.id_ruangan ? String(item.id_ruangan) : "",
      tanggal: item.tanggal,
      jam_mulai: item.jam_mulai,
      jam_selesai: item.jam_selesai,
      nidnDosenPengawas: item.nidnDosenPengawas,
    });
  };

  const closeEditDialog = () => {
    if (isEditSubmitting) return;
    setEditingExam(null);
    setEditError(null);
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingExam) return;
    setEditError(null);

    const validated = validateExamForm(editForm);
    if ("error" in validated) {
      setEditError(validated.error);
      return;
    }

    try {
      setIsEditSubmitting(true);
      await updateJadwalUjian(editingExam.id_jadwalUjian, validated.payload);
      setEditingExam(null);
      await loadData();
    } catch (err: unknown) {
      setEditError(
        err instanceof Error ? err.message : "Tidak dapat memperbarui data.",
      );
    } finally {
      setIsEditSubmitting(false);
    }
  };

  const handleOpenDelete = (item: JadwalUjianItem) => {
    setOpenPopoverId(null);
    setDeleteError(null);
    setDeletingExam(item);
  };

  const closeDeleteDialog = () => {
    if (isDeleting) return;
    setDeleteError(null);
    setDeletingExam(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingExam) return;

    try {
      setIsDeleting(true);
      setDeleteError(null);
      await deleteJadwalUjian(deletingExam.id_jadwalUjian);
      setDeletingExam(null);
      await loadData();
    } catch (err: unknown) {
      setDeleteError(
        err instanceof Error ? err.message : "Tidak dapat menghapus data.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const renderExamFields = (
    values: ExamFormState,
    setValues: React.Dispatch<React.SetStateAction<ExamFormState>>,
    disabled: boolean,
  ) => {
    const selectedCourseLabel =
      courseOptions.find((c) => c.kode_mk === values.kode_mk)?.nama_mk || "";
    const selectedLecturerLabel =
      lecturerNameByNidn.get(values.nidnDosenPengawas) || "";
    const selectedRoomLabel =
      rooms.find((r) => String(r.id_ruangan) === values.id_ruangan)
        ?.nama_ruangan || "";

    return (
      <FieldGroup className="mt-4">
        <Field>
          <Label className="text-[#334155] text-xs font-bold">
            MATA KULIAH<span className="text-[#EF4444]">*</span>
          </Label>
          <Select
            value={values.kode_mk}
            onValueChange={(value) => {
              if (value) setValues((prev) => ({ ...prev, kode_mk: value }));
            }}
            disabled={disabled}
          >
            <SelectTrigger className="w-full h-9">
              <SelectValue placeholder="Pilih Mata Kuliah">
                {values.kode_mk
                  ? `${values.kode_mk}${selectedCourseLabel ? ` - ${selectedCourseLabel}` : ""}`
                  : undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {courseOptions.map((c) => (
                <SelectItem key={c.kode_mk} value={c.kode_mk}>
                  {c.kode_mk} - {c.nama_mk}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <Label className="text-[#334155] text-xs font-bold">
            DOSEN PENGAWAS<span className="text-[#EF4444]">*</span>
          </Label>
          <Select
            value={values.nidnDosenPengawas}
            onValueChange={(value) => {
              if (value) {
                setValues((prev) => ({ ...prev, nidnDosenPengawas: value }));
              }
            }}
            disabled={disabled}
          >
            <SelectTrigger className="w-full h-9">
              <SelectValue placeholder="Pilih Dosen Pengawas">
                {values.nidnDosenPengawas
                  ? `${selectedLecturerLabel || values.nidnDosenPengawas} (${values.nidnDosenPengawas})`
                  : undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {activeLecturerOptions.map((d) => (
                <SelectItem key={d.nidn} value={d.nidn}>
                  {d.nama_lengkap} ({d.nidn})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field>
            <Label className="text-[#334155] text-xs font-bold">
              RUANGAN<span className="text-[#EF4444]">*</span>
            </Label>
            <Select
              value={values.id_ruangan}
              onValueChange={(value) => {
                if (value) {
                  setValues((prev) => ({ ...prev, id_ruangan: value }));
                }
              }}
              disabled={disabled}
            >
              <SelectTrigger className="w-full h-9">
                <SelectValue placeholder="Pilih Ruangan">
                  {values.id_ruangan
                    ? selectedRoomLabel || `Ruangan #${values.id_ruangan}`
                    : undefined}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {rooms.map((room) => (
                  <SelectItem
                    key={room.id_ruangan}
                    value={String(room.id_ruangan)}
                  >
                    {room.nama_ruangan}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <Label className="text-[#334155] text-xs font-bold">
              TANGGAL<span className="text-[#EF4444]">*</span>
            </Label>
            <Input
              type="date"
              value={values.tanggal}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, tanggal: e.target.value }))
              }
              className="h-9"
              required
              disabled={disabled}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field>
            <Label className="text-[#334155] text-xs font-bold">
              JAM MULAI<span className="text-[#EF4444]">*</span>
            </Label>
            <Input
              type="time"
              value={values.jam_mulai}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, jam_mulai: e.target.value }))
              }
              className="h-9"
              required
              disabled={disabled}
            />
          </Field>

          <Field>
            <Label className="text-[#334155] text-xs font-bold">
              JAM SELESAI<span className="text-[#EF4444]">*</span>
            </Label>
            <Input
              type="time"
              value={values.jam_selesai}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, jam_selesai: e.target.value }))
              }
              className="h-9"
              required
              disabled={disabled}
            />
          </Field>
        </div>
      </FieldGroup>
    );
  };

  return (
    <div className="px-8 py-12 w-full flex flex-col gap-6">
      <header className="flex items-center justify-between w-full">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">Manajemen Jadwal Ujian</h1>
          <p className="font-semibold text-sm text-gray-400">
            Kelola jadwal ujian mata kuliah, ruangan, dan dosen pengawas
          </p>
        </div>

        <Dialog
          open={openAdd}
          onOpenChange={(isOpen) => {
            setOpenAdd(isOpen);
            if (!isOpen) resetAddForm();
          }}
        >
          <DialogTrigger
            render={
              <Button variant="third">
                <PlusIcon size={4} /> Tambah Jadwal Ujian
              </Button>
            }
          />
          <DialogContent>
            <form onSubmit={handleAddSubmit}>
              <DialogHeader>
                <DialogTitle>Tambah Jadwal Ujian</DialogTitle>
                <DialogDescription>
                  Tambahkan jadwal ujian baru ke SPOT, secara Manual atau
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
                    <CalendarClock />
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
                  {renderExamFields(formData, setFormData, isSubmitting)}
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
                          href="/templates/JadwalUjian.xlsx"
                          download="tambah-jadwal-ujian.xlsx"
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
                placeholder="Cari Jadwal Ujian"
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
                        onClick={() => handleSort("tanggal")}
                        className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                      >
                        Tanggal & Waktu
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </button>
                    </TableHead>
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      <button
                        type="button"
                        onClick={() => handleSort("ruangan")}
                        className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                      >
                        Ruangan
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </button>
                    </TableHead>
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      <button
                        type="button"
                        onClick={() => handleSort("pengawas")}
                        className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                      >
                        Dosen Pengawas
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
                        colSpan={5}
                        className="py-12 text-center text-sm text-gray-400"
                      >
                        Memuat data jadwal ujian...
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
                  ) : sortedSchedules.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-12 text-center text-sm text-gray-400"
                      >
                        Data jadwal ujian tidak ditemukan.
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedSchedules.map((item) => {
                      const supervisorName =
                        lecturerNameByNidn.get(item.nidnDosenPengawas) || "-";
                      return (
                        <TableRow
                          key={item.id_jadwalUjian}
                          className="border-b border-[#F1F5F9] hover:bg-slate-50/50"
                        >
                          <TableCell className="py-5 px-6 text-left">
                            <div className="flex flex-col">
                              <span className="font-semibold text-sm text-[#1E293B]">
                                {item.nama_mk}
                              </span>
                              <span className="text-xs text-[#64748B]">
                                {item.kode_mk}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-5 px-6 text-left">
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-[#1E293B]">
                                {formatTanggalUjian(item.tanggal)}
                              </span>
                              <span className="text-xs text-[#64748B]">
                                {item.jam_mulai} - {item.jam_selesai}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-5 px-6 text-left">
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-[#1E293B]">
                                {item.nama_ruangan}
                              </span>
                              <span className="text-xs text-[#64748B]">
                                ID: {item.id_ruangan}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-5 px-6 text-left">
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-[#1E293B]">
                                {supervisorName}
                              </span>
                              <span className="text-xs text-[#64748B]">
                                NIDN: {item.nidnDosenPengawas || "-"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-5 px-6 text-center">
                            <div className="flex justify-center">
                              <Popover
                                open={openPopoverId === item.id_jadwalUjian}
                                onOpenChange={(isOpen) =>
                                  setOpenPopoverId(
                                    isOpen ? item.id_jadwalUjian : null,
                                  )
                                }
                              >
                                <PopoverTrigger
                                  render={
                                    <button
                                      type="button"
                                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#4D77D7] hover:bg-slate-100 transition-colors cursor-pointer"
                                    >
                                      <SquarePen size={18} />
                                    </button>
                                  }
                                />
                                <PopoverContent
                                  align="end"
                                  className="w-36 p-1.5 gap-1"
                                >
                                  <Button
                                    variant="ghost"
                                    type="button"
                                    onClick={() => handleOpenEdit(item)}
                                    className="w-full justify-start gap-2 h-8 px-2.5 text-xs font-medium text-[#334155]"
                                  >
                                    <Pencil size={14} />
                                    Edit
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    type="button"
                                    onClick={() => handleOpenDelete(item)}
                                    className="w-full justify-start gap-2 h-8 px-2.5 text-xs font-medium text-[#EF4444] hover:text-[#DC2626] hover:bg-[#FEF2F2]"
                                  >
                                    <Trash2 size={14} />
                                    Delete
                                  </Button>
                                </PopoverContent>
                              </Popover>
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

      <Dialog
        open={Boolean(editingExam)}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeEditDialog();
        }}
      >
        <DialogContent>
          <form onSubmit={handleEditSubmit}>
            <DialogHeader>
              <DialogTitle>Edit Jadwal Ujian</DialogTitle>
              <DialogDescription>
                Perbarui mata kuliah, ruangan, waktu ujian, atau dosen pengawas.
              </DialogDescription>
            </DialogHeader>

            {renderExamFields(editForm, setEditForm, isEditSubmitting)}

            {editError && (
              <p className="mt-3 text-xs font-medium text-[#EF4444]">
                {editError}
              </p>
            )}

            <DialogFooter className="mt-3.5">
              <DialogClose
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="text-[#475569]"
                    disabled={isEditSubmitting}
                  >
                    Cancel
                  </Button>
                }
              />
              <Button
                type="submit"
                variant="primary"
                className="flex items-center gap-1.5"
                disabled={isEditSubmitting}
              >
                <CheckIcon size={16} className="translate-y-0.5" />
                {isEditSubmitting ? "Menyimpan..." : "Simpan Data"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deletingExam)}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeDeleteDialog();
        }}
      >
        <AlertDialogContent className="sm:max-w-md p-6">
          {deletingExam && (
            <>
              <AlertDialogHeader>
                <AlertDialogMedia className="bg-[#FEF2F2] text-[#EF4444]">
                  <Trash2 />
                </AlertDialogMedia>
                <AlertDialogTitle>Hapus Jadwal Ujian?</AlertDialogTitle>
                <AlertDialogDescription>
                  Apakah Anda yakin ingin menghapus jadwal ujian{" "}
                  <span className="font-semibold text-[#1E293B]">
                    {deletingExam.nama_mk}
                  </span>{" "}
                  ({formatTanggalUjian(deletingExam.tanggal)},{" "}
                  {deletingExam.jam_mulai} - {deletingExam.jam_selesai})?
                  Tindakan ini tidak dapat dibatalkan.
                </AlertDialogDescription>
              </AlertDialogHeader>

              {deleteError && (
                <p className="text-xs font-medium text-[#EF4444]">
                  {deleteError}
                </p>
              )}

              <AlertDialogFooter className="-mx-6 -mb-6 mt-1 px-6 py-4">
                <AlertDialogCancel
                  disabled={isDeleting}
                  onClick={closeDeleteDialog}
                >
                  Batal
                </AlertDialogCancel>
                <Button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="bg-[#EF4444] text-white hover:bg-[#DC2626]"
                >
                  {isDeleting ? "Menghapus..." : "Hapus"}
                </Button>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
