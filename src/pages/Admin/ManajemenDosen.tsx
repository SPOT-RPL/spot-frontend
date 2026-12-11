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
  addDosen,
  deleteDosen,
  fetchDosen,
  fetchDosenDetail,
  importDosenFile,
  updateDosen,
} from "@/services/Admin/dosenService";
import type {
  AddDosenPayload,
  DosenKelasItem,
  DosenResponse,
} from "@/types/Admin/dosen";
import type { StatusPenggunaValue } from "@/types/Admin/mahasiswa";
import {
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
  UserPlus,
} from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";

const getDosenSearchFields = (dosen: DosenResponse) => [dosen.nidn];

const MAX_IMPORT_FILE_SIZE = 10 * 1024 * 1024;
const STATUS_OPTIONS: Array<{ value: StatusPenggunaValue; label: string }> = [
  { value: "Aktif", label: "Aktif" },
  { value: "TidakAktif", label: "Tidak Aktif" },
];

export default function ManajemenDosen() {
  const [dataDosen, setDataDosen] = useState<DosenResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [openPopoverKey, setOpenPopoverKey] = useState<string | null>(null);

  const [editingDosen, setEditingDosen] = useState<DosenResponse | null>(null);
  const [editForm, setEditForm] = useState<{
    nama_lengkap: string;
    nidnBaru: string;
    email: string;
    statusPengguna: StatusPenggunaValue;
  }>({
    nama_lengkap: "",
    nidnBaru: "",
    email: "",
    statusPengguna: "Aktif",
  });

  const [teachingClasses, setTeachingClasses] = useState<DosenKelasItem[]>([]);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [deletingDosen, setDeletingDosen] = useState<DosenResponse | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState<AddDosenPayload>({
    nama_lengkap: "",
    nidn: "",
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
    sortedUsers: sortedDosen,
  } = useAdminUserTable(dataDosen, getDosenSearchFields);

  const loadDataDosen = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const data = await fetchDosen();
      setDataDosen(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDataDosen();
  }, [loadDataDosen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({ nama_lengkap: "", nidn: "", email: "" });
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
        await importDosenFile(file);
        resetForm();
        setOpenAdd(false);
        await loadDataDosen();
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
      !formData.nidn.trim() ||
      !formData.email.trim()
    ) {
      setFormError("Semua field wajib diisi.");
      return;
    }

    try {
      setIsSubmitting(true);
      const trimmedNama = formData.nama_lengkap.trim();
      const trimmedNidn = formData.nidn.trim();
      const trimmedEmail = formData.email.trim();

      const created = await addDosen({
        nama_lengkap: trimmedNama,
        nidn: trimmedNidn,
        email: trimmedEmail,
      });

      resetForm();
      setOpenAdd(false);
      setCreatedAccount({
        roleLabel: "Dosen",
        identifierLabel: "NIDN",
        identifier: (created.nidn || created.dosen?.nidn || trimmedNidn).trim(),
        nama_lengkap: created.nama_lengkap || trimmedNama,
        email: created.email || trimmedEmail,
        password: created.password || "",
      });
      await loadDataDosen();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Tidak dapat menyimpan data.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeEditDialog = () => {
    setEditingDosen(null);
    setEditError(null);
    setTeachingClasses([]);
    setIsLoadingDetail(false);
  };

  const handleOpenEdit = async (dosen: DosenResponse) => {
    setOpenPopoverKey(null);
    const currentNidn = (dosen.nidn || "").trim();

    setEditingDosen(dosen);
    setEditForm({
      nama_lengkap: dosen.nama_lengkap || "",
      nidnBaru: currentNidn,
      email: dosen.email || "",
      statusPengguna: isAccountActive(dosen.status) ? "Aktif" : "TidakAktif",
    });
    setTeachingClasses([]);
    setEditError(null);

    if (!currentNidn) {
      setIsLoadingDetail(false);
      return;
    }

    try {
      setIsLoadingDetail(true);
      const detail = await fetchDosenDetail(currentNidn);

      setEditForm({
        nama_lengkap: detail.pengguna?.nama_lengkap || dosen.nama_lengkap,
        nidnBaru: (detail.nidn || currentNidn).trim(),
        email: detail.pengguna?.email || dosen.email,
        statusPengguna: isAccountActive(detail.pengguna?.status)
          ? "Aktif"
          : "TidakAktif",
      });
      setTeachingClasses(detail.kelas || []);
    } catch (err: unknown) {
      setEditError(
        err instanceof Error ? err.message : "Gagal memuat detail dosen.",
      );
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEditError(null);

    const nidnLama = (editingDosen?.nidn || "").trim();
    const trimmedNama = editForm.nama_lengkap.trim();
    const trimmedNidnBaru = editForm.nidnBaru.trim();
    const trimmedEmail = editForm.email.trim();

    if (!nidnLama) {
      setEditError("NIDN dosen tidak ditemukan.");
      return;
    }

    if (!trimmedNama || !trimmedNidnBaru || !trimmedEmail) {
      setEditError("Semua field wajib diisi.");
      return;
    }

    if (trimmedNidnBaru.length > 10) {
      setEditError("NIDN maksimal terdiri dari 10 karakter.");
      return;
    }

    try {
      setIsEditSubmitting(true);
      await updateDosen(nidnLama, {
        fullName: trimmedNama,
        nidn: trimmedNidnBaru,
        email: trimmedEmail,
        status: editForm.statusPengguna,
      });

      closeEditDialog();
      await loadDataDosen();
    } catch (err: unknown) {
      setEditError(
        err instanceof Error ? err.message : "Tidak dapat memperbarui data.",
      );
    } finally {
      setIsEditSubmitting(false);
    }
  };

  const handleOpenDelete = (dosen: DosenResponse) => {
    setOpenPopoverKey(null);
    setDeleteError(null);
    setDeletingDosen(dosen);
  };

  const closeDeleteDialog = () => {
    if (isDeleting) return;
    setDeleteError(null);
    setDeletingDosen(null);
  };

  const handleConfirmDelete = async () => {
    const nidn = (deletingDosen?.nidn || "").trim();
    if (!nidn) {
      setDeleteError("NIDN dosen tidak ditemukan.");
      return;
    }

    try {
      setIsDeleting(true);
      setDeleteError(null);
      await deleteDosen(nidn);
      setDeletingDosen(null);
      await loadDataDosen();
    } catch (err: unknown) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Tidak dapat menghapus akun dosen.",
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
          <h1 className="text-3xl font-bold">Manajemen Akun Dosen</h1>
          <p className="font-semibold text-sm text-gray-400">
            Konfigurasi dan pantau Akun Dosen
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
                <DialogTitle>Tambah Akun Dosen</DialogTitle>
                <DialogDescription>
                  Tambahkan data Dosen baru ke SPOT, secara Manual atau melalui
                  Impor File CSV dan Excel.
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
                        id="nama_lengkap"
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
                        NIDN<span className="text-[#EF4444]">*</span>
                      </Label>
                      <Input
                        id="nidn"
                        name="nidn"
                        value={formData.nidn}
                        onChange={handleChange}
                        placeholder="Contoh: 6182401018"
                        className="h-9"
                        required
                        disabled={isSubmitting}
                      />
                    </Field>
                    <Field>
                      <Label className="text-[#334155] text-xs font-bold">
                        EMAIL DOSEN<span className="text-[#EF4444]">*</span>
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Contoh: Kumara.Ivan@unpar.ac.id"
                        className="h-9"
                        required
                        disabled={isSubmitting}
                      />
                    </Field>
                  </FieldGroup>

                  {formError && (
                    <p className="mt-3 text-xs font-medium text-[#EF4444]">
                      {formError}
                    </p>
                  )}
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
                          href="/templates/Dosen.xlsx"
                          download="tambah-dosen.xlsx"
                        >
                          <Download size={16} color="#4D77D7" />
                        </a>
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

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
                placeholder="Cari Dosen"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <StatusFilterPopover
              selectedStatus={selectedStatus}
              onSelectStatus={setSelectedStatus}
              counts={statusCounts}
              description="Pilih Status Dosen"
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
                        Memuat data dosen...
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
                  ) : sortedDosen.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-12 text-center text-sm text-gray-400"
                      >
                        Data Dosen tidak ditemukan.
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedDosen.map((dosen) => {
                      const formatted = formatTimestamp(dosen.timeStamp);
                      const rowKey = String(dosen.id || dosen.email);

                      return (
                        <TableRow
                          key={rowKey}
                          className="border-b border-[#F1F5F9] hover:bg-slate-50/50"
                        >
                          <TableCell className="py-5 px-6 font-semibold text-sm text-[#1E293B]">
                            {dosen.nama_lengkap}
                          </TableCell>
                          <TableCell className="py-5 px-6 text-sm text-[#64748B]">
                            {dosen.email}
                          </TableCell>
                          <TableCell className="py-5 px-6 text-center">
                            <div className="flex flex-col items-center justify-center text-xs text-[#64748B] leading-tight">
                              <span>{formatted.date}</span>
                              <span>{formatted.time}</span>
                            </div>
                          </TableCell>
                          <TableCell className="py-5 px-6 text-center">
                            <div className="flex justify-center">
                              <AccountStatusBadge status={dosen.status} />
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
                                      aria-label={`Aksi untuk ${dosen.nama_lengkap}`}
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
                                    onClick={() => handleOpenEdit(dosen)}
                                    className="w-full justify-start gap-2.5 px-2.5 py-2 h-9 text-xs font-semibold text-[#334155] hover:bg-slate-100 hover:text-[#4D77D7]"
                                  >
                                    <Pencil size={14} />
                                    Edit
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => handleOpenDelete(dosen)}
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
        open={Boolean(editingDosen)}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeEditDialog();
        }}
      >
        <DialogContent>
          <form onSubmit={handleEditSubmit}>
            <DialogHeader>
              <DialogTitle>Edit Akun Dosen</DialogTitle>
              <DialogDescription>
                Perbarui informasi akun dosen dan status keaktifannya di SPOT.
              </DialogDescription>
            </DialogHeader>

            <FieldGroup className="mt-4">
              <Field>
                <Label
                  htmlFor="edit_dosen_nama"
                  className="text-[#334155] text-xs font-bold"
                >
                  NAMA LENGKAP<span className="text-[#EF4444]">*</span>
                </Label>
                <Input
                  id="edit_dosen_nama"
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
                  htmlFor="edit_dosen_nidn"
                  className="text-[#334155] text-xs font-bold"
                >
                  NIDN<span className="text-[#EF4444]">*</span>
                </Label>
                <Input
                  id="edit_dosen_nidn"
                  name="nidnBaru"
                  value={editForm.nidnBaru}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      nidnBaru: e.target.value,
                    }))
                  }
                  placeholder="Contoh: 2000618001"
                  maxLength={10}
                  className="h-9"
                  required
                  disabled={isEditSubmitting || isLoadingDetail}
                />
              </Field>

              <Field>
                <Label
                  htmlFor="edit_dosen_email"
                  className="text-[#334155] text-xs font-bold"
                >
                  EMAIL DOSEN<span className="text-[#EF4444]">*</span>
                </Label>
                <Input
                  id="edit_dosen_email"
                  name="email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Kumara.Ivan@unpar.ac.id"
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

              {(isLoadingDetail || teachingClasses.length > 0) && (
                <Field>
                  <Label className="text-[#334155] text-xs font-bold">
                    KELAS DIAMPU
                  </Label>
                  {isLoadingDetail ? (
                    <p className="text-xs text-[#94A3B8] py-1">
                      Memuat daftar kelas...
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-36 overflow-y-auto pr-1">
                      {teachingClasses.map((item, idx) => (
                        <div
                          key={`${item.matakuliah.nama_mk}-${item.nama_kelas}-${idx}`}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#334155]"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="font-semibold block truncate">
                              {item.matakuliah.nama_mk}
                            </span>
                            <span className="text-[11px] text-[#64748B]">
                              Kelas {item.nama_kelas}
                            </span>
                          </div>
                        </div>
                      ))}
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
        open={Boolean(deletingDosen)}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeDeleteDialog();
        }}
      >
        <AlertDialogContent className="sm:max-w-md p-6">
          {deletingDosen && (
            <>
              <AlertDialogHeader>
                <AlertDialogMedia className="bg-[#FEF2F2] text-[#EF4444]">
                  <Trash2 />
                </AlertDialogMedia>
                <AlertDialogTitle>Hapus Akun Dosen?</AlertDialogTitle>
                <AlertDialogDescription>
                  Apakah Anda yakin ingin menghapus akun{" "}
                  <span className="font-semibold text-[#1E293B]">
                    {deletingDosen.nama_lengkap}
                  </span>
                  {deletingDosen.nidn ? ` (${deletingDosen.nidn})` : ""}?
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
