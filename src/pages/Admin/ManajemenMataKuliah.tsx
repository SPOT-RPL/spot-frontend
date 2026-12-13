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
  addMataKuliah,
  deleteMataKuliah,
  fetchMataKuliah,
  importMataKuliahFile,
  updateMataKuliah,
} from "@/services/Admin/mataKuliahService";
import { fetchRooms, type RoomOption } from "@/services/Admin/roomService";
import type { DosenResponse } from "@/types/Admin/dosen";
import type {
  AddJadwalItem,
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
  Pencil,
  PlusIcon,
  Search,
  SquarePen,
  Trash2,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";

const MAX_IMPORT_FILE_SIZE = 10 * 1024 * 1024;
const HARI_OPTIONS: HariType[] = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

const DEFAULT_JADWAL_ITEM: AddJadwalItem = {
  hari: "Senin",
  jam_mulai: "",
  jam_akhir: "",
};

const INITIAL_FORM: AddMataKuliahPayload = {
  kode_mk: "",
  nama_mk: "",
  nama_kelas: "",
  nidn: "",
  id_ruangan: "",
  jadwalKuliah: [{ ...DEFAULT_JADWAL_ITEM }],
};

function validateScheduleList(
  schedules: Array<{ hari: HariType; jam_mulai: string; jam_akhir: string }>,
): string | null {
  if (schedules.length === 0) {
    return "Minimal harus ada 1 jadwal kuliah.";
  }

  for (const s of schedules) {
    if (!s.jam_mulai.trim() || !s.jam_akhir.trim()) {
      return "Semua field jadwal wajib diisi.";
    }
    if (s.jam_mulai.trim() >= s.jam_akhir.trim()) {
      return "Jam akhir harus lebih besar dari jam mulai.";
    }
  }

  for (let i = 0; i < schedules.length; i++) {
    for (let j = i + 1; j < schedules.length; j++) {
      const a = schedules[i];
      const b = schedules[j];
      if (
        a.hari === b.hari &&
        a.jam_mulai.trim() < b.jam_akhir.trim() &&
        a.jam_akhir.trim() > b.jam_mulai.trim()
      ) {
        return "Jadwal pada hari yang sama tidak boleh saling bertabrakan.";
      }
    }
  }

  return null;
}

type CourseSortField = "matakuliah" | "dosen" | "waktu";

export default function ManajemenMataKuliah() {
  const [dataMataKuliah, setDataMataKuliah] = useState<MataKuliahResponse[]>(
    [],
  );
  const [lecturers, setLecturers] = useState<DosenResponse[]>([]);
  const [rooms, setRooms] = useState<RoomOption[]>([]);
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
  const [openPopoverKey, setOpenPopoverKey] = useState<string | null>(null);

  const [editingMatkul, setEditingMatkul] = useState<MataKuliahResponse | null>(
    null,
  );
  const [editForm, setEditForm] = useState<{
    nama_mk: string;
    nama_kelas: string;
    nidn: string;
    schedules: Array<{
      hari: HariType;
      jam_mulai: string;
      jam_akhir: string;
      id_ruangan: string;
    }>;
  }>({
    nama_mk: "",
    nama_kelas: "",
    nidn: "",
    schedules: [{ hari: "Senin", jam_mulai: "", jam_akhir: "", id_ruangan: "" }],
  });
  const [editError, setEditError] = useState<string | null>(null);
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);

  const [deletingMatkul, setDeletingMatkul] =
    useState<MataKuliahResponse | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadDataMataKuliah = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const [data, dosenList, roomList] = await Promise.all([
        fetchMataKuliah(),
        fetchDosen().catch(() => [] as DosenResponse[]),
        fetchRooms().catch(() => [] as RoomOption[]),
      ]);
      setDataMataKuliah(data);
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
      fetchMataKuliah(),
      fetchDosen().catch(() => [] as DosenResponse[]),
      fetchRooms().catch(() => [] as RoomOption[]),
    ])
      .then(([data, dosenList, roomList]) => {
        if (!active) return;
        setDataMataKuliah(data);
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

  const roomNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of rooms) {
      map.set(String(r.id_ruangan), r.nama_ruangan);
    }
    return map;
  }, [rooms]);

  const renderLecturerSelect = (
    value: string,
    onValueChange: (nextNidn: string) => void,
    disabled: boolean,
  ) => {
    const labelName = lecturerNameByNidn.get(value) || "";
    return (
      <Select
        value={value}
        onValueChange={(nextValue) => {
          if (nextValue) onValueChange(nextValue);
        }}
        disabled={disabled}
      >
        <SelectTrigger className="w-full h-9">
          <SelectValue placeholder="Pilih Dosen Pengampu">
            {value ? `${labelName || value} (${value})` : undefined}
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
    );
  };

  const renderRoomSelect = (
    value: string,
    onValueChange: (nextRoomId: string) => void,
    disabled: boolean,
    triggerClassName = "w-full h-9",
  ) => {
    const roomName = roomNameById.get(value) || "";
    return (
      <Select
        value={value}
        onValueChange={(nextValue) => {
          if (nextValue) onValueChange(nextValue);
        }}
        disabled={disabled}
      >
        <SelectTrigger className={triggerClassName}>
          <SelectValue placeholder="Pilih Ruangan">
            {value ? roomName || `Ruangan #${value}` : undefined}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {rooms.map((room) => (
            <SelectItem key={room.id_ruangan} value={String(room.id_ruangan)}>
              {room.nama_ruangan}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  };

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
    setFormData({
      ...INITIAL_FORM,
      jadwalKuliah: [{ ...DEFAULT_JADWAL_ITEM }],
    });
    setFile(null);
    setActiveTab("input_manual");
    setFormError(null);
  };

  const handleScheduleChange = (
    index: number,
    field: keyof AddJadwalItem,
    value: string,
  ) => {
    setFormData((prev) => ({
      ...prev,
      jadwalKuliah: prev.jadwalKuliah.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const handleAddSchedule = () => {
    setFormData((prev) => ({
      ...prev,
      jadwalKuliah: [...prev.jadwalKuliah, { ...DEFAULT_JADWAL_ITEM }],
    }));
  };

  const handleRemoveSchedule = (index: number) => {
    setFormData((prev) => {
      if (prev.jadwalKuliah.length <= 1) return prev;
      return {
        ...prev,
        jadwalKuliah: prev.jadwalKuliah.filter((_, idx) => idx !== index),
      };
    });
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
      !formData.id_ruangan.trim()
    ) {
      setFormError("Semua field wajib diisi.");
      return;
    }

    if (!Number.isInteger(roomId) || roomId <= 0) {
      setFormError("ID Ruangan harus berupa angka positif.");
      return;
    }

    const scheduleError = validateScheduleList(formData.jadwalKuliah);
    if (scheduleError) {
      setFormError(scheduleError);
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
        jadwalKuliah: formData.jadwalKuliah.map((item) => ({
          hari: item.hari,
          jam_mulai: item.jam_mulai.trim(),
          jam_akhir: item.jam_akhir.trim(),
        })),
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

  const handleOpenEdit = (item: MataKuliahResponse) => {
    setOpenPopoverKey(null);
    setEditError(null);
    setEditingMatkul(item);
    setEditForm({
      nama_mk: item.nama_mk,
      nama_kelas: item.nama_kelas === "-" ? "" : item.nama_kelas,
      nidn: item.nidn,
      schedules:
        item.jadwalList.length > 0
          ? item.jadwalList.map((j) => ({
              hari: (HARI_OPTIONS.includes(j.hari as HariType)
                ? j.hari
                : "Senin") as HariType,
              jam_mulai: j.jam_mulai.slice(0, 5),
              jam_akhir: j.jam_akhir.slice(0, 5),
              id_ruangan: j.id_ruangan ? String(j.id_ruangan) : "",
            }))
          : [{ hari: "Senin", jam_mulai: "", jam_akhir: "", id_ruangan: "" }],
    });
  };

  const closeEditDialog = () => {
    if (isEditSubmitting) return;
    setEditingMatkul(null);
    setEditError(null);
  };

  const handleEditScheduleChange = (
    index: number,
    field: "hari" | "jam_mulai" | "jam_akhir" | "id_ruangan",
    value: string,
  ) => {
    setEditForm((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s, idx) =>
        idx === index ? { ...s, [field]: value } : s,
      ),
    }));
  };

  const handleAddEditSchedule = () => {
    setEditForm((prev) => ({
      ...prev,
      schedules: [
        ...prev.schedules,
        { hari: "Senin", jam_mulai: "", jam_akhir: "", id_ruangan: "" },
      ],
    }));
  };

  const handleRemoveEditSchedule = (index: number) => {
    setEditForm((prev) => {
      if (prev.schedules.length <= 1) return prev;
      return {
        ...prev,
        schedules: prev.schedules.filter((_, idx) => idx !== index),
      };
    });
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEditError(null);

    if (!editingMatkul?.id_kelas) {
      setEditError("Kelas untuk mata kuliah ini tidak ditemukan.");
      return;
    }

    const trimmedNamaMk = editForm.nama_mk.trim();
    const trimmedKelas = editForm.nama_kelas.trim();
    const trimmedNidn = editForm.nidn.trim();

    if (!trimmedNamaMk || !trimmedKelas || !trimmedNidn) {
      setEditError("Semua field wajib diisi.");
      return;
    }

    const scheduleError = validateScheduleList(editForm.schedules);
    if (scheduleError) {
      setEditError(scheduleError);
      return;
    }

    const parsedSchedules: Array<{
      hari: HariType;
      jam_mulai: string;
      jam_akhir: string;
      id_ruangan: number;
    }> = [];

    for (const s of editForm.schedules) {
      const roomId = Number(s.id_ruangan);
      if (!s.id_ruangan.trim()) {
        setEditError("Semua field jadwal wajib diisi.");
        return;
      }
      if (!Number.isInteger(roomId) || roomId <= 0) {
        setEditError("ID Ruangan harus berupa angka positif.");
        return;
      }
      parsedSchedules.push({
        hari: s.hari,
        jam_mulai: s.jam_mulai.trim(),
        jam_akhir: s.jam_akhir.trim(),
        id_ruangan: roomId,
      });
    }

    try {
      setIsEditSubmitting(true);
      await updateMataKuliah({
        kode_mk: editingMatkul.kode_mk,
        id_kelas: editingMatkul.id_kelas,
        nama_mk: trimmedNamaMk,
        nama_kelas: trimmedKelas,
        nidn: trimmedNidn,
        jadwalKuliah: parsedSchedules,
      });

      setEditingMatkul(null);
      await loadDataMataKuliah();
    } catch (err: unknown) {
      setEditError(
        err instanceof Error ? err.message : "Tidak dapat memperbarui data.",
      );
    } finally {
      setIsEditSubmitting(false);
    }
  };

  const handleOpenDelete = (item: MataKuliahResponse) => {
    setOpenPopoverKey(null);
    setDeleteError(null);
    setDeletingMatkul(item);
  };

  const closeDeleteDialog = () => {
    if (isDeleting) return;
    setDeleteError(null);
    setDeletingMatkul(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingMatkul) return;

    try {
      setIsDeleting(true);
      setDeleteError(null);
      await deleteMataKuliah(deletingMatkul.kode_mk);
      setDeletingMatkul(null);
      await loadDataMataKuliah();
    } catch (err: unknown) {
      setDeleteError(
        err instanceof Error ? err.message : "Gagal menghapus mata kuliah.",
      );
    } finally {
      setIsDeleting(false);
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
          <DialogContent className="max-h-[85vh] overflow-y-auto">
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
                          DOSEN PENGAMPU<span className="text-[#EF4444]">*</span>
                        </Label>
                        {renderLecturerSelect(
                          formData.nidn,
                          (nidn) => setFormData((prev) => ({ ...prev, nidn })),
                          isSubmitting,
                        )}
                      </Field>
                      <Field>
                        <Label className="text-[#334155] text-xs font-bold">
                          RUANGAN<span className="text-[#EF4444]">*</span>
                        </Label>
                        {renderRoomSelect(
                          formData.id_ruangan,
                          (id_ruangan) =>
                            setFormData((prev) => ({ ...prev, id_ruangan })),
                          isSubmitting,
                        )}
                      </Field>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <Label className="text-[#334155] text-xs font-bold">
                          JADWAL KULIAH<span className="text-[#EF4444]">*</span>
                        </Label>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleAddSchedule}
                          disabled={isSubmitting}
                          className="h-7 px-2.5 text-xs text-[#4D77D7] border-[#CBD5E1]"
                        >
                          <PlusIcon size={14} />
                          Tambah Jadwal
                        </Button>
                      </div>

                      <div className="space-y-2.5">
                        {formData.jadwalKuliah.map((jadwal, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/60 p-3 space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-[#64748B]">
                                Sesi {idx + 1}
                              </span>
                              {formData.jadwalKuliah.length > 1 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  onClick={() => handleRemoveSchedule(idx)}
                                  disabled={isSubmitting}
                                  className="h-6 px-2 text-xs text-[#EF4444] hover:text-[#DC2626] hover:bg-[#FEF2F2]"
                                >
                                  <Trash2 size={13} />
                                  Hapus
                                </Button>
                              )}
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                              <Field>
                                <Label className="text-[#334155] text-xs font-bold">
                                  HARI<span className="text-[#EF4444]">*</span>
                                </Label>
                                <Select
                                  value={jadwal.hari}
                                  onValueChange={(value) => {
                                    if (value) {
                                      handleScheduleChange(
                                        idx,
                                        "hari",
                                        value as HariType,
                                      );
                                    }
                                  }}
                                  disabled={isSubmitting}
                                >
                                  <SelectTrigger className="w-full h-9 bg-white">
                                    <SelectValue placeholder="Pilih Hari">
                                      {jadwal.hari}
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
                                  JAM MULAI
                                  <span className="text-[#EF4444]">*</span>
                                </Label>
                                <Input
                                  type="time"
                                  value={jadwal.jam_mulai}
                                  onChange={(e) =>
                                    handleScheduleChange(
                                      idx,
                                      "jam_mulai",
                                      e.target.value,
                                    )
                                  }
                                  className="h-9 bg-white"
                                  required
                                  disabled={isSubmitting}
                                />
                              </Field>
                              <Field>
                                <Label className="text-[#334155] text-xs font-bold">
                                  JAM AKHIR
                                  <span className="text-[#EF4444]">*</span>
                                </Label>
                                <Input
                                  type="time"
                                  value={jadwal.jam_akhir}
                                  onChange={(e) =>
                                    handleScheduleChange(
                                      idx,
                                      "jam_akhir",
                                      e.target.value,
                                    )
                                  }
                                  className="h-9 bg-white"
                                  required
                                  disabled={isSubmitting}
                                />
                              </Field>
                            </div>
                          </div>
                        ))}
                      </div>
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
                                  {jadwal.nama_ruangan
                                    ? ` • ${jadwal.nama_ruangan}`
                                    : ""}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-[#94A3B8]">-</span>
                          )}
                        </TableCell>
                        <TableCell className="py-5 px-6 text-center">
                          <div className="flex justify-center">
                            <Popover
                              open={openPopoverKey === item.id}
                              onOpenChange={(isOpen) =>
                                setOpenPopoverKey(isOpen ? item.id : null)
                              }
                            >
                              <PopoverTrigger
                                render={
                                  <button
                                    type="button"
                                    aria-label={`Aksi untuk ${item.nama_mk}`}
                                    className="text-[#94A3B8] hover:text-[#4D77D7] transition-colors cursor-pointer"
                                  >
                                    <SquarePen size={18} />
                                  </button>
                                }
                              />
                              <PopoverContent
                                align="end"
                                className="w-40 p-1.5 gap-1"
                              >
                                <Button
                                  type="button"
                                  variant="ghost"
                                  disabled={!item.id_kelas}
                                  onClick={() => handleOpenEdit(item)}
                                  className="w-full justify-start gap-2.5 px-2.5 py-2 h-9 text-xs font-semibold text-[#334155] hover:bg-slate-100 hover:text-[#4D77D7]"
                                >
                                  <Pencil size={14} />
                                  Edit
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  onClick={() => handleOpenDelete(item)}
                                  className="w-full justify-start gap-2.5 px-2.5 py-2 h-9 text-xs font-semibold text-[#EF4444] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                                >
                                  <Trash2 size={14} />
                                  Delete
                                </Button>
                              </PopoverContent>
                            </Popover>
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

      <Dialog
        open={Boolean(editingMatkul)}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeEditDialog();
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <form onSubmit={handleEditSubmit}>
            <DialogHeader>
              <DialogTitle>Edit Mata Kuliah</DialogTitle>
              <DialogDescription>
                Perbarui informasi mata kuliah, dosen pengampu, dan jadwal
                perkuliahan.
              </DialogDescription>
            </DialogHeader>

            <FieldGroup className="mt-4">
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <Label className="text-[#334155] text-xs font-bold">
                    KODE MATA KULIAH
                  </Label>
                  <Input
                    value={editingMatkul?.kode_mk || ""}
                    className="h-9 bg-slate-50"
                    disabled
                  />
                </Field>
                <Field>
                  <Label
                    htmlFor="edit_nama_kelas"
                    className="text-[#334155] text-xs font-bold"
                  >
                    KELAS<span className="text-[#EF4444]">*</span>
                  </Label>
                  <Input
                    id="edit_nama_kelas"
                    value={editForm.nama_kelas}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        nama_kelas: e.target.value,
                      }))
                    }
                    placeholder="Contoh: A"
                    className="h-9"
                    required
                    disabled={isEditSubmitting}
                  />
                </Field>
              </div>

              <Field>
                <Label
                  htmlFor="edit_nama_mk"
                  className="text-[#334155] text-xs font-bold"
                >
                  NAMA MATA KULIAH<span className="text-[#EF4444]">*</span>
                </Label>
                <Input
                  id="edit_nama_mk"
                  value={editForm.nama_mk}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      nama_mk: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Rekayasa Perangkat Lunak"
                  className="h-9"
                  required
                  disabled={isEditSubmitting}
                />
              </Field>

              <Field>
                <Label className="text-[#334155] text-xs font-bold">
                  DOSEN PENGAMPU<span className="text-[#EF4444]">*</span>
                </Label>
                {renderLecturerSelect(
                  editForm.nidn,
                  (nidn) => setEditForm((prev) => ({ ...prev, nidn })),
                  isEditSubmitting,
                )}
              </Field>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label className="text-[#334155] text-xs font-bold">
                    JADWAL KULIAH<span className="text-[#EF4444]">*</span>
                  </Label>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddEditSchedule}
                    disabled={isEditSubmitting}
                    className="h-7 px-2.5 text-xs text-[#4D77D7] border-[#CBD5E1]"
                  >
                    <PlusIcon size={14} />
                    Tambah Jadwal
                  </Button>
                </div>

                <div className="space-y-2.5">
                  {editForm.schedules.map((jadwal, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/60 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#64748B]">
                          Sesi {idx + 1}
                        </span>
                        {editForm.schedules.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => handleRemoveEditSchedule(idx)}
                            disabled={isEditSubmitting}
                            className="h-6 px-2 text-xs text-[#EF4444] hover:text-[#DC2626] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 size={13} />
                            Hapus
                          </Button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <Field>
                          <Label className="text-[#334155] text-xs font-bold">
                            RUANGAN<span className="text-[#EF4444]">*</span>
                          </Label>
                          {renderRoomSelect(
                            jadwal.id_ruangan,
                            (id_ruangan) =>
                              handleEditScheduleChange(
                                idx,
                                "id_ruangan",
                                id_ruangan,
                              ),
                            isEditSubmitting,
                            "w-full h-9 bg-white",
                          )}
                        </Field>
                        <Field>
                          <Label className="text-[#334155] text-xs font-bold">
                            HARI<span className="text-[#EF4444]">*</span>
                          </Label>
                          <Select
                            value={jadwal.hari}
                            onValueChange={(value) => {
                              if (value) {
                                handleEditScheduleChange(idx, "hari", value);
                              }
                            }}
                            disabled={isEditSubmitting}
                          >
                            <SelectTrigger className="w-full h-9 bg-white">
                              <SelectValue placeholder="Pilih Hari">
                                {jadwal.hari}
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
                            type="time"
                            value={jadwal.jam_mulai}
                            onChange={(e) =>
                              handleEditScheduleChange(
                                idx,
                                "jam_mulai",
                                e.target.value,
                              )
                            }
                            className="h-9 bg-white"
                            required
                            disabled={isEditSubmitting}
                          />
                        </Field>
                        <Field>
                          <Label className="text-[#334155] text-xs font-bold">
                            JAM AKHIR<span className="text-[#EF4444]">*</span>
                          </Label>
                          <Input
                            type="time"
                            value={jadwal.jam_akhir}
                            onChange={(e) =>
                              handleEditScheduleChange(
                                idx,
                                "jam_akhir",
                                e.target.value,
                              )
                            }
                            className="h-9 bg-white"
                            required
                            disabled={isEditSubmitting}
                          />
                        </Field>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </FieldGroup>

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
        open={Boolean(deletingMatkul)}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeDeleteDialog();
        }}
      >
        <AlertDialogContent className="sm:max-w-md p-6">
          {deletingMatkul && (
            <>
              <AlertDialogHeader>
                <AlertDialogMedia className="bg-[#FEF2F2] text-[#EF4444]">
                  <Trash2 />
                </AlertDialogMedia>
                <AlertDialogTitle>Hapus Mata Kuliah?</AlertDialogTitle>
                <AlertDialogDescription>
                  Apakah Anda yakin ingin menghapus mata kuliah{" "}
                  <span className="font-semibold text-[#1E293B]">
                    {deletingMatkul.nama_mk}
                  </span>{" "}
                  ({deletingMatkul.kode_mk})? Tindakan ini tidak dapat
                  dibatalkan.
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
