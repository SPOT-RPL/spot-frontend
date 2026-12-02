import { AccountStatusBadge } from "@/components/Admin/AccountStatusBadge";
import { StatusFilterPopover } from "@/components/Admin/StatusFilterPopover";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminUserTable } from "@/hooks/useAdminUserTable";
import { formatTimestamp } from "@/lib/utils";
import {
  addDosen,
  fetchDosen,
  importDosenFile,
} from "@/services/Admin/dosenService";
import type { AddDosenPayload, DosenResponse } from "@/types/Admin/dosen";
import {
  CheckIcon,
  ChevronsUpDown,
  Download,
  FilePlus,
  FileText,
  PlusIcon,
  Search,
  SquarePen,
  UserPlus,
} from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";

const getDosenSearchFields = (dosen: DosenResponse) => [dosen.nidn];

const MAX_IMPORT_FILE_SIZE = 10 * 1024 * 1024;

const handleDownload = (): void => {
  <a href="/templates/Dosen.xlsx" download="template-dosen.xlsx"></a>;
};

export default function ManajemenDosen() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [dataDosen, setDataDosen] = useState<DosenResponse[]>([]);

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("input_manual");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState<AddDosenPayload>({
    nama_lengkap: "",
    nidn: "",
    email: "",
  });

  const [file, setFile] = useState<File | null>(null);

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
    setError(null);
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
        setOpen(false);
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
      return null;
    }

    try {
      setIsSubmitting(true);
      await addDosen({
        nama_lengkap: formData.nama_lengkap.trim(),
        nidn: formData.nidn.trim(),
        email: formData.email.trim(),
      });

      resetForm();
      setOpen(false);
      await loadDataDosen();
    } catch (err: any) {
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
          <h1 className="text-3xl font-bold">Manajemen Akun Dosen</h1>
          <p className="font-semibold text-sm text-gray-400">
            Konfigurasi dan pantau Akun Dosen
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
                        disabled={isLoading}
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
                        disabled={isLoading}
                      />
                    </Field>
                    <Field>
                      <Label className="text-[#334155] text-xs font-bold">
                        EMAIL Dosen<span className="text-[#EF4444]">*</span>
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Contoh: Kumara.Ivan@unpar.ac.id"
                        className="h-9"
                        required
                        disabled={isLoading}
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
        <Card className="w-full">
          <Card.Header className="flex justify-between items-center">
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

                      return (
                        <TableRow
                          key={dosen.id || dosen.email}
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
