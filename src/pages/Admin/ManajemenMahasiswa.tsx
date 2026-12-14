import { AccountStatusBadge } from "@/components/Admin/AccountStatusBadge";
import {
  CreatedAccountDialog,
  type CreatedAccountInfo,
} from "@/components/Admin/CreatedAccountDialog";
import { StatusFilterPopover } from "@/components/Admin/StatusFilterPopover";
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
import { useAdminUserTable } from "@/hooks/useAdminUserTable";
import { formatTimestamp, isAccountActive } from "@/lib/utils";
import {
  addMahasiswa,
  deleteMahasiswa,
  fetchMahasiswa,
  fetchMahasiswaDetail,
  importMahasiswaFIle,
  updateMahasiswa,
} from "@/services/Admin/mahasiswaService";
import type {
  AddMahasiswaPayload,
  MahasiswaKelasItem,
  MahasiswaResponse,
  StatusPenggunaValue,
} from "@/types/Admin/mahasiswa";
import {
  CheckIcon,
  ChevronsUpDown,
  Download,
  FilePlus,
  FileText,
  Pencil,
  PlusIcon,
  RotateCcw,
  Search,
  SquarePen,
  Trash2,
  UserPlus,
} from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";

const getMahasiswaSearchFields = (mahasiswa: MahasiswaResponse) => [
  mahasiswa.npm,
];

const MAX_IMPORT_FILE_SIZE = 10 * 1024 * 1024;
const STATUS_OPTIONS: Array<{ value: StatusPenggunaValue; label: string }> = [
  { value: "Aktif", label: "Aktif" },
  { value: "TidakAktif", label: "Tidak Aktif" },
];

export default function ManajemenMahasiswa() {
  const [dataMahasiswa, setDataMahasiswa] = useState<MahasiswaResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [openPopoverKey, setOpenPopoverKey] = useState<string | null>(null);

  const [editingMahasiswa, setEditingMahasiswa] =
    useState<MahasiswaResponse | null>(null);
  const [editForm, setEditForm] = useState<{
    nama_lengkap: string;
    npmBaru: string;
    email: string;
    statusPengguna: StatusPenggunaValue;
  }>({
    nama_lengkap: "",
    npmBaru: "",
    email: "",
    statusPengguna: "Aktif",
  });
  const [enrolledClasses, setEnrolledClasses] = useState<MahasiswaKelasItem[]>(
    [],
  );
  const [removedClassIds, setRemovedClassIds] = useState<number[]>([]);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [deletingMahasiswa, setDeletingMahasiswa] =
    useState<MahasiswaResponse | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState<AddMahasiswaPayload>({
    nama_lengkap: "",
    npm: "",
    email: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState("input_manual");
  const [createdAccount, setCreatedAccount] =
    useState<CreatedAccountInfo | null>(null);

  const {
    searchQuery,
    setSearchQuery,
    selectedStatus,
    setSelectedStatus,
    statusCounts,
    handleSort,
    sortedUsers: sortedMahasiswa,
  } = useAdminUserTable(dataMahasiswa, getMahasiswaSearchFields);

  const loadDataMahasiswa = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const data = await fetchMahasiswa();
      setDataMahasiswa(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDataMahasiswa();
  }, [loadDataMahasiswa]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({ nama_lengkap: "", npm: "", email: "" });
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
        await importMahasiswaFIle(file);
        resetForm();
        setOpenAdd(false);
        await loadDataMahasiswa();
      } catch (err) {
        setFormError(
          err instanceof Error ? err.message : "Tidak dapat mengimpor data.",
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (
      !formData.nama_lengkap.trim() ||
      !formData.npm.trim() ||
      !formData.email.trim()
    ) {
      setFormError("Semua field wajib diisi.");
      return;
    }

    try {
      setIsSubmitting(true);
      const trimmedNama = formData.nama_lengkap.trim();
      const trimmedNpm = formData.npm.trim();
      const trimmedEmail = formData.email.trim();

      const created = await addMahasiswa({
        nama_lengkap: trimmedNama,
        npm: trimmedNpm,
        email: trimmedEmail,
      });

      resetForm();
      setOpenAdd(false);
      setCreatedAccount({
        roleLabel: "Mahasiswa",
        identifierLabel: "NPM",
        identifier: (
          created.npm ||
          created.mahasiswa?.npm ||
          trimmedNpm
        ).trim(),
        nama_lengkap: created.nama_lengkap || trimmedNama,
        email: created.email || trimmedEmail,
        password: created.password || "",
      });
      await loadDataMahasiswa();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Tidak dapat menyimpan data.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeEditDialog = () => {
    setEditingMahasiswa(null);
    setEditError(null);
    setEnrolledClasses([]);
    setRemovedClassIds([]);
    setIsLoadingDetail(false);
  };

  const handleOpenEdit = async (mahasiswa: MahasiswaResponse) => {
    setOpenPopoverKey(null);
    const currentNpm = (mahasiswa.npm || "").trim();

    setEditingMahasiswa(mahasiswa);
    setEditForm({
      nama_lengkap: mahasiswa.nama_lengkap || "",
      npmBaru: currentNpm,
      email: mahasiswa.email || "",
      statusPengguna: isAccountActive(mahasiswa.status)
        ? "Aktif"
        : "TidakAktif",
    });
    setEnrolledClasses([]);
    setRemovedClassIds([]);
    setEditError(null);

    if (!currentNpm) {
      setIsLoadingDetail(false);
      return;
    }

    try {
      setIsLoadingDetail(true);
      const detail = await fetchMahasiswaDetail(currentNpm);

      setEditForm({
        nama_lengkap: detail.pengguna?.nama_lengkap || mahasiswa.nama_lengkap,
        npmBaru: (detail.npm || currentNpm).trim(),
        email: detail.pengguna?.email || mahasiswa.email,
        statusPengguna: isAccountActive(detail.pengguna?.status)
          ? "Aktif"
          : "TidakAktif",
      });
      setEnrolledClasses(detail.pengambilanMatakuliah || []);
    } catch (err: unknown) {
      setEditError(
        err instanceof Error ? err.message : "Gagal memuat detail mahasiswa.",
      );
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const toggleClassRemoval = (idKelas: number) => {
    setRemovedClassIds((prev) =>
      prev.includes(idKelas)
        ? prev.filter((id) => id !== idKelas)
        : [...prev, idKelas],
    );
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEditError(null);

    const npmLama = (editingMahasiswa?.npm || "").trim();
    const trimmedNama = editForm.nama_lengkap.trim();
    const trimmedNpmBaru = editForm.npmBaru.trim();
    const trimmedEmail = editForm.email.trim();

    if (!npmLama) {
      setEditError("NPM mahasiswa tidak ditemukan.");
      return;
    }

    if (!trimmedNama || !trimmedNpmBaru || !trimmedEmail) {
      setEditError("Semua field wajib diisi.");
      return;
    }

    if (trimmedNpmBaru.length > 10) {
      setEditError("NPM maksimal terdiri dari 10 karakter.");
      return;
    }

    try {
      setIsEditSubmitting(true);
      await updateMahasiswa(npmLama, {
        fullName: trimmedNama,
        npm: trimmedNpmBaru,
        email: trimmedEmail,
        status: editForm.statusPengguna,
        idKelasDihapus: removedClassIds,
      });

      closeEditDialog();
      await loadDataMahasiswa();
    } catch (err: unknown) {
      setEditError(
        err instanceof Error ? err.message : "Tidak dapat memperbarui data.",
      );
    } finally {
      setIsEditSubmitting(false);
    }
  };

  const handleOpenDelete = (mahasiswa: MahasiswaResponse) => {
    setOpenPopoverKey(null);
    setDeleteError(null);
    setDeletingMahasiswa(mahasiswa);
  };

  const closeDeleteDialog = () => {
    if (isDeleting) return;
    setDeleteError(null);
    setDeletingMahasiswa(null);
  };

  const handleConfirmDelete = async () => {
    const npm = (deletingMahasiswa?.npm || "").trim();
    if (!npm) {
      setDeleteError("NPM mahasiswa tidak ditemukan.");
      return;
    }

    try {
      setIsDeleting(true);
      setDeleteError(null);
      await deleteMahasiswa(npm);
      setDeletingMahasiswa(null);
      await loadDataMahasiswa();
    } catch (err: unknown) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Tidak dapat menghapus akun mahasiswa.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const selectedStatusLabel =
    STATUS_OPTIONS.find((opt) => opt.value === editForm.statusPengguna)
      ?.label || "Aktif";

  return (
    <div className="px-8 py-12 w-full flex flex-col gap-6">
      <header className="flex items-center justify-between w-full">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">Manajemen Akun Mahasiswa</h1>
          <p className="font-semibold text-sm text-gray-400">
            Konfigurasi dan pantau Akun Mahasiswa
          </p>
        </div>
        <Dialog
          open={openAdd}
          onOpenChange={(isOpenAdd) => {
            setOpenAdd(isOpenAdd);
            if (!isOpenAdd) resetForm();
          }}
        >
          <DialogTrigger
            render={
              <Button variant="third">
                <PlusIcon size={4} /> Tambah Akun
              </Button>
            }
          />
          <DialogContent>
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Tambah Akun Mahasiswa</DialogTitle>
                <DialogDescription>
                  Tambahkan data mahasiswa baru ke SPOT, secara Manual atau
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
                        name="nama_lengkap"
                        value={formData.nama_lengkap}
                        onChange={handleChange}
                        placeholder="Contoh: Kumara Ivan"
                        className="h-9"
                        required
                        disabled={isSubmitting}
                      />
                    </Field>
                    <Field>
                      <Label className="text-[#334155] text-xs font-bold">
                        NPM<span className="text-[#EF4444]">*</span>
                      </Label>
                      <Input
                        name="npm"
                        value={formData.npm}
                        onChange={handleChange}
                        placeholder="Contoh: 6182401018"
                        className="h-9"
                        required
                        disabled={isSubmitting}
                      />
                    </Field>
                    <Field>
                      <Label className="text-[#334155] text-xs font-bold">
                        EMAIL MAHASISWA<span className="text-[#EF4444]">*</span>
                      </Label>
                      <Input
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Contoh: kumara.ivan@student.unpar.ac.id"
                        className="h-9"
                        required
                        disabled={isSubmitting}
                      />
                    </Field>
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
                          href="/templates/Mahasiswa.xlsx"
                          download="tambah-mahasiswa.xlsx"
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

            <StatusFilterPopover
              selectedStatus={selectedStatus}
              onSelectStatus={setSelectedStatus}
              counts={statusCounts}
              description="Pilih Status Mahasiswa"
            />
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
                      const rowKey = String(mahasiswa.id || mahasiswa.email);

                      return (
                        <TableRow
                          key={rowKey}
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
                              <AccountStatusBadge status={mahasiswa.status} />
                            </div>
                          </TableCell>
                          <TableCell className="py-5 px-6 text-center">
                            <div className="flex justify-center">
                              <Popover
                                open={openPopoverKey === rowKey}
                                onOpenChange={(isOpen) =>
                                  setOpenPopoverKey(isOpen ? rowKey : null)
                                }
                              >
                                  <PopoverTrigger
                                    render={
                                      <button
                                        type="button"
                                        aria-label={`Aksi untuk ${mahasiswa.nama_lengkap}`}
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
                                      onClick={() => handleOpenEdit(mahasiswa)}
                                      className="w-full justify-start gap-2.5 px-2.5 py-2 h-9 text-xs font-semibold text-[#334155] hover:bg-slate-100 hover:text-[#4D77D7]"
                                    >
                                      <Pencil size={14} />
                                      Edit
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      onClick={() => handleOpenDelete(mahasiswa)}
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
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </Card.Content>
        </Card>
      </section>

      <CreatedAccountDialog
        account={createdAccount}
        onClose={() => setCreatedAccount(null)}
      />

      <Dialog
        open={Boolean(editingMahasiswa)}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeEditDialog();
        }}
      >
        <DialogContent>
          <form onSubmit={handleEditSubmit}>
            <DialogHeader>
              <DialogTitle>Edit Akun Mahasiswa</DialogTitle>
              <DialogDescription>
                Perbarui informasi akun mahasiswa dan status keaktifannya di
                SPOT.
              </DialogDescription>
            </DialogHeader>

            <FieldGroup className="mt-4">
              <Field>
                <Label
                  className="text-[#334155] text-xs font-bold"
                >
                  NAMA LENGKAP<span className="text-[#EF4444]">*</span>
                </Label>
                <Input
                  name="nama_lengkap"
                  value={editForm.nama_lengkap}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      nama_lengkap: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Kumara Ivan"
                  className="h-9"
                  required
                  disabled={isEditSubmitting || isLoadingDetail}
                />
              </Field>

              <Field>
                <Label
                  className="text-[#334155] text-xs font-bold"
                >
                  NPM<span className="text-[#EF4444]">*</span>
                </Label>
                <Input
                  name="npmBaru"
                  value={editForm.npmBaru}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      npmBaru: e.target.value,
                    }))
                  }
                  placeholder="Contoh: 6182401018"
                  maxLength={10}
                  className="h-9"
                  required
                  disabled={isEditSubmitting || isLoadingDetail}
                />
              </Field>

              <Field>
                <Label
                  className="text-[#334155] text-xs font-bold"
                >
                  EMAIL MAHASISWA<span className="text-[#EF4444]">*</span>
                </Label>
                <Input
                  name="email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  placeholder="Contoh: kumara.ivan@student.unpar.ac.id"
                  className="h-9"
                  required
                  disabled={isEditSubmitting || isLoadingDetail}
                />
              </Field>

              <Field>
                <Label className="text-[#334155] text-xs font-bold">
                  STATUS AKUN<span className="text-[#EF4444]">*</span>
                </Label>
                <Select
                  value={editForm.statusPengguna}
                  onValueChange={(value) => {
                    if (value === "Aktif" || value === "TidakAktif") {
                      setEditForm((prev) => ({
                        ...prev,
                        statusPengguna: value,
                      }));
                    }
                  }}
                  disabled={isEditSubmitting || isLoadingDetail}
                >
                  <SelectTrigger className="w-full h-9">
                    <SelectValue placeholder="Pilih Status">
                      {selectedStatusLabel}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              {(isLoadingDetail || enrolledClasses.length > 0) && (
                <Field>
                  <Label className="text-[#334155] text-xs font-bold">
                    MATA KULIAH DIAMBIL
                  </Label>
                  {isLoadingDetail ? (
                    <p className="text-xs text-[#94A3B8] py-1">
                      Memuat daftar mata kuliah...
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-36 overflow-y-auto pr-1">
                      {enrolledClasses.map((item) => {
                        const isMarkedForRemoval = removedClassIds.includes(
                          item.id_kelas,
                        );

                        return (
                          <div
                            key={item.id_kelas}
                            className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                              isMarkedForRemoval
                                ? "border-[#FECACA] bg-[#FEF2F2]/70 text-[#991B1B]"
                                : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155]"
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <span
                                className={`font-semibold block truncate ${
                                  isMarkedForRemoval ? "line-through" : ""
                                }`}
                              >
                                {item.kelas.matakuliah.nama_mk}
                              </span>
                              <span className="text-[11px] text-[#64748B]">
                                Kelas {item.kelas.nama_kelas}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => toggleClassRemoval(item.id_kelas)}
                              disabled={isEditSubmitting}
                              className={`h-7 px-2 text-xs ${
                                isMarkedForRemoval
                                  ? "text-[#4D77D7] hover:bg-blue-50"
                                  : "text-[#EF4444] hover:bg-[#FEF2F2]"
                              }`}
                            >
                              {isMarkedForRemoval ? (
                                <>
                                  <RotateCcw size={13} />
                                  Batal
                                </>
                              ) : (
                                <>
                                  <Trash2 size={13} />
                                  Hapus
                                </>
                              )}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Field>
              )}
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
                disabled={isEditSubmitting || isLoadingDetail}
              >
                <CheckIcon size={16} className="translate-y-0.5" />
                {isEditSubmitting ? "Menyimpan..." : "Simpan Data"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deletingMahasiswa)}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeDeleteDialog();
        }}
      >
        <AlertDialogContent className="sm:max-w-md p-6">
          {deletingMahasiswa && (
            <>
              <AlertDialogHeader>
                <AlertDialogMedia className="bg-[#FEF2F2] text-[#EF4444]">
                  <Trash2 />
                </AlertDialogMedia>
                <AlertDialogTitle>Hapus Akun Mahasiswa?</AlertDialogTitle>
                <AlertDialogDescription>
                  Apakah Anda yakin ingin menghapus akun{" "}
                  <span className="font-semibold text-[#1E293B]">
                    {deletingMahasiswa.nama_lengkap}
                  </span>
                  {deletingMahasiswa.npm ? ` (${deletingMahasiswa.npm})` : ""}?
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
