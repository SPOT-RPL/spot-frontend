import {
  CreatedAccountDialog,
  type CreatedAccountInfo,
} from "@/components/Admin/CreatedAccountDialog";
import Card from "@/components/card/Card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { CARD_ITEMS } from "@/config/Admin/statisticConfig";
import {
  formatAdminActivity,
  formatTanggalAktivitasWIB,
  formatTanggalPresentasi,
  TUGAS_BESAR_BADGE_MAP,
} from "@/lib/adminActivityFormat";
import { addDosen } from "@/services/Admin/dosenService";
import { addMahasiswa } from "@/services/Admin/mahasiswaService";
import {
  fetchLatestActivity,
  fetchPresentationSchedules,
  fetchStatistics,
} from "@/services/Admin/statisticService";
import type {
  AdminActivityItem,
  AdminPresentationScheduleItem,
  StatisticResponse,
} from "@/types/Admin/statistics";
import {
  ArrowRight,
  CheckIcon,
  PlusIcon,
  RotateCcw,
  UserPlus,
} from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";

type AccountType = "mahasiswa" | "dosen";

export default function Admin() {
  const [statistic, setStatistic] = useState<StatisticResponse | null>(null);
  const [statLoading, setStatLoading] = useState(true);
  const [statError, setStatError] = useState("");

  const [activities, setActivities] = useState<AdminActivityItem[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState("");

  const [presentationSchedule, setPresentationSchedule] = useState<
    AdminPresentationScheduleItem[]
  >([]);
  const [presentationLoading, setPresentationLoading] = useState(true);
  const [presentationError, setPresentationError] = useState("");

  const [openAddAccount, setOpenAddAccount] = useState(false);
  const [accountType, setAccountType] = useState<AccountType>("mahasiswa");
  const [formData, setFormData] = useState({
    nama_lengkap: "",
    identifier: "",
    email: "",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdAccount, setCreatedAccount] =
    useState<CreatedAccountInfo | null>(null);

  const loadStatistics = useCallback(async () => {
    try {
      setStatLoading(true);
      setStatError("");
      const data = await fetchStatistics();
      setStatistic(data);
    } catch (err: unknown) {
      setStatError(
        err instanceof Error ? err.message : "Gagal memuat statistik",
      );
    } finally {
      setStatLoading(false);
    }
  }, []);

  const loadActivities = useCallback(async () => {
    try {
      setActivityLoading(true);
      setActivityError("");
      const data = await fetchLatestActivity();
      setActivities(data);
    } catch (err: unknown) {
      setActivityError(
        err instanceof Error ? err.message : "Gagal memuat aktivitas terbaru",
      );
    } finally {
      setActivityLoading(false);
    }
  }, []);

  const loadPresentations = useCallback(async () => {
    try {
      setPresentationLoading(true);
      setPresentationError("");
      const data = await fetchPresentationSchedules(false);
      setPresentationSchedule(data);
    } catch (err: unknown) {
      setPresentationError(
        err instanceof Error ? err.message : "Gagal memuat jadwal presentasi",
      );
    } finally {
      setPresentationLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.all([loadStatistics(), loadActivities(), loadPresentations()]);
  }, [loadStatistics, loadActivities, loadPresentations]);

  const resetAccountForm = () => {
    setFormData({ nama_lengkap: "", identifier: "", email: "" });
    setFormError(null);
    setAccountType("mahasiswa");
  };

  const handleAccountSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = formData.nama_lengkap.trim();
    const trimmedIdentifier = formData.identifier.trim();
    const trimmedEmail = formData.email.trim();
    const identifierLabel = accountType === "mahasiswa" ? "NPM" : "NIDN";

    if (!trimmedName || !trimmedIdentifier || !trimmedEmail) {
      setFormError("Semua field wajib diisi.");
      return;
    }

    if (trimmedIdentifier.length > 10) {
      setFormError(`${identifierLabel} maksimal terdiri dari 10 karakter.`);
      return;
    }

    try {
      setIsSubmitting(true);

      if (accountType === "mahasiswa") {
        const created = await addMahasiswa({
          nama_lengkap: trimmedName,
          npm: trimmedIdentifier,
          email: trimmedEmail,
        });

        setCreatedAccount({
          roleLabel: "Mahasiswa",
          identifierLabel: "NPM",
          identifier: (
            created.npm ||
            created.mahasiswa?.npm ||
            trimmedIdentifier
          ).trim(),
          nama_lengkap: created.nama_lengkap || trimmedName,
          email: created.email || trimmedEmail,
          password: created.password || "",
        });
      } else {
        const created = await addDosen({
          nama_lengkap: trimmedName,
          nidn: trimmedIdentifier,
          email: trimmedEmail,
        });

        setCreatedAccount({
          roleLabel: "Dosen",
          identifierLabel: "NIDN",
          identifier: (
            created.nidn ||
            created.dosen?.nidn ||
            trimmedIdentifier
          ).trim(),
          nama_lengkap: created.nama_lengkap || trimmedName,
          email: created.email || trimmedEmail,
          password: created.password || "",
        });
      }

      resetAccountForm();
      setOpenAddAccount(false);
      await Promise.all([loadStatistics(), loadActivities()]);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Tidak dapat menyimpan akun.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="px-8 py-10 w-full flex flex-col gap-6">
      <header className="flex items-center justify-between w-full gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="font-semibold text-sm text-gray-400">
            Pantau sistem dan masukkan data jadwal
          </p>
        </div>

        <Button
          variant="third"
          type="button"
          onClick={() => setOpenAddAccount(true)}
        >
          <PlusIcon className="w-4 h-4" /> Tambah Akun
        </Button>
      </header>

      {statError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{statError}</span>
          <Button
            type="button"
            variant="outline"
            onClick={loadStatistics}
            className="h-8 text-xs bg-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Muat Ulang
          </Button>
        </div>
      )}

      <section className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {CARD_ITEMS.map((card) => {
          const IconComponent = card.icon;
          const value = statistic ? statistic[card.key] : 0;
          return (
            <Card key={card.key}>
              <Card.Content className="p-3.5 gap-3">
                <div className="flex justify-between items-center w-full gap-2">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#545454]">
                    {card.title}
                  </span>
                  <div className="w-8 h-8 flex justify-center items-center bg-[#E2E8F0] rounded-lg shrink-0 text-[#334155]">
                    <IconComponent size={18} />
                  </div>
                </div>
                <div className="text-5xl font-extrabold text-[#1E1E1E]">
                  {statLoading ? (
                    <span className="inline-block w-16 h-12 bg-gray-200 animate-pulse rounded-lg" />
                  ) : (
                    value
                  )}
                </div>
                <div className="text-xs font-medium text-[#757575]">
                  {card.unit}
                </div>
              </Card.Content>
              <Card.Footer to={card.path} />
            </Card>
          );
        })}
      </section>

      <section className="w-full">
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <Card padding="md" className="h-full">
            <Card.Header
              title="Aktivitas Terakhir"
              action={
                <ArrowRight className="w-4 h-4 text-gray-500 hover:text-gray-900 transition-colors" />
              }
              actionTo="aktivitas"
            />
            <Card.Content className="flex flex-col gap-3 p-3 justify-start">
              {activityLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-gray-100 p-3.5 flex items-center gap-4 animate-pulse"
                  >
                    <div className="w-11 h-11 rounded-xl bg-gray-200 shrink-0" />
                    <div className="flex-1 flex flex-col gap-2">
                      <div className="h-4 w-48 bg-gray-200 rounded" />
                      <div className="h-3 w-64 bg-gray-100 rounded" />
                      <div className="h-2.5 w-36 bg-gray-100 rounded" />
                    </div>
                  </div>
                ))
              ) : activityError ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
                  <p className="text-sm text-red-500">{activityError}</p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={loadActivities}
                    className="h-8 text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Coba Lagi
                  </Button>
                </div>
              ) : activities.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-sm text-gray-400">
                  Belum ada aktivitas terbaru.
                </div>
              ) : (
                activities.map((item) => {
                  const { title, Icon, detail, iconColor, iconBg } =
                    formatAdminActivity(item);
                  return (
                    <div
                      key={item.id_aktivitas}
                      className="bg-white rounded-2xl border border-gray-200/80 p-3.5 flex items-center gap-4 hover:border-gray-300 transition-colors "
                    >
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
                      >
                        <Icon className={`w-5 h-5 ${iconColor}`} />
                      </div>
                      <div className="flex flex-col min-w-0 flex-1">
                        <span className="font-bold text-sm md:text-base text-gray-900 truncate">
                          {title}
                        </span>
                        <p
                          className="text-xs md:text-sm text-gray-600 truncate mt-0.5"
                          title={detail}
                        >
                          {detail}
                        </p>
                        <span className="text-[11px] font-medium text-slate-400 mt-1.5">
                          {formatTanggalAktivitasWIB(item.waktu)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </Card.Content>
          </Card>

          <Card padding="md" className="h-full">
            <Card.Header
              title="Jadwal Presentasi"
              action={
                <ArrowRight className="w-4 h-4 text-gray-500 hover:text-gray-900 transition-colors" />
              }
              actionTo="jadwal-presentasi"
            />
            <Card.Content className="p-3 justify-start">
              <div className="w-full overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-[#F1F5F9] hover:bg-transparent">
                      <TableHead className="py-3 px-3 text-left font-semibold text-xs text-[#64748B]">
                        Mata Kuliah
                      </TableHead>
                      <TableHead className="py-3 px-3 text-left font-semibold text-xs text-[#64748B]">
                        Dosen Pengampu
                      </TableHead>
                      <TableHead className="py-3 px-3 text-left font-semibold text-xs text-[#64748B]">
                        Jadwal
                      </TableHead>
                      <TableHead className="py-3 px-3 text-center font-semibold text-xs text-[#64748B]">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {presentationLoading ? (
                      Array.from({ length: 4 }).map((_, idx) => (
                        <TableRow key={idx} className="animate-pulse">
                          <TableCell className="py-4 px-3">
                            <div className="h-4 w-32 bg-gray-200 rounded" />
                          </TableCell>
                          <TableCell className="py-4 px-3">
                            <div className="h-4 w-28 bg-gray-200 rounded" />
                          </TableCell>
                          <TableCell className="py-4 px-3">
                            <div className="h-4 w-24 bg-gray-200 rounded" />
                          </TableCell>
                          <TableCell className="py-4 px-3 text-center">
                            <div className="h-5 w-20 bg-gray-200 rounded-full mx-auto" />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : presentationError ? (
                      <TableRow>
                        <TableCell colSpan={4} className="py-10 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <span className="text-sm text-red-500">
                              {presentationError}
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={loadPresentations}
                              className="h-8 text-xs"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Coba Lagi
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : presentationSchedule.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="py-12 text-center text-sm text-gray-400"
                        >
                          Belum ada jadwal presentasi.
                        </TableCell>
                      </TableRow>
                    ) : (
                      presentationSchedule.map((jadwal, idx) => {
                        const status =
                          jadwal.kelompok.tugasBesar.status_tugas_besar;
                        const statusBadge = TUGAS_BESAR_BADGE_MAP[status];
                        const kelas = jadwal.kelompok.tugasBesar.kelas;

                        return (
                          <TableRow
                            key={jadwal.id_jadwal ?? idx}
                            className="border-b border-[#F1F5F9] last:border-0"
                          >
                            <TableCell className="py-3.5 px-3">
                              <div className="flex flex-col">
                                <span className="font-semibold text-sm text-[#1E293B]">
                                  {kelas.matakuliah.nama_mk}
                                </span>
                                <span className="text-xs text-[#64748B]">
                                  Kelas {kelas.nama_kelas}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="py-3.5 px-3 text-sm text-[#334155]">
                              {kelas.dosen.pengguna.nama_lengkap}
                            </TableCell>
                            <TableCell className="py-3.5 px-3">
                              <div className="flex flex-col">
                                <span className="text-xs font-medium text-[#1E293B]">
                                  {formatTanggalPresentasi(jadwal.tanggal)}
                                </span>
                                <span className="text-xs text-[#64748B]">
                                  {jadwal.jam_mulai} - {jadwal.jam_selesai}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="py-3.5 px-3 text-center">
                              <Badge variant={statusBadge.badge}>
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
          </Card>
        </div>
      </section>

      <Dialog
        open={openAddAccount}
        onOpenChange={(isOpen) => {
          setOpenAddAccount(isOpen);
          if (!isOpen) resetAccountForm();
        }}
      >
        <DialogContent className="sm:max-w-md p-6">
          <DialogHeader className="flex flex-row items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#EEF2FF] text-[#4D77D7] flex items-center justify-center shrink-0">
              <UserPlus size={20} />
            </div>
            <div className="flex flex-col gap-0.5 text-left">
              <DialogTitle className="leading-tight">
                Tambah Akun Baru
              </DialogTitle>
              <DialogDescription className="leading-5">
                Buat akun Mahasiswa atau Dosen baru secara langsung.
              </DialogDescription>
            </div>
          </DialogHeader>

          <form onSubmit={handleAccountSubmit} className="mt-2">
            <Tabs
              value={accountType}
              onValueChange={(value) => {
                setAccountType(value as AccountType);
                setFormError(null);
              }}
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="mahasiswa">Mahasiswa</TabsTrigger>
                <TabsTrigger value="dosen">Dosen</TabsTrigger>
              </TabsList>

              <TabsContent value="mahasiswa" className="mt-4">
                <FieldGroup className="gap-4">
                  <Field>
                    <Label htmlFor="quick-nama-mhs">Nama Lengkap</Label>
                    <Input
                      id="quick-nama-mhs"
                      placeholder="Masukkan nama lengkap mahasiswa"
                      value={formData.nama_lengkap}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          nama_lengkap: e.target.value,
                        }))
                      }
                      disabled={isSubmitting}
                    />
                  </Field>
                  <Field>
                    <Label htmlFor="quick-npm">NPM</Label>
                    <Input
                      id="quick-npm"
                      placeholder="Contoh: 6182401001"
                      maxLength={10}
                      value={formData.identifier}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          identifier: e.target.value,
                        }))
                      }
                      disabled={isSubmitting}
                    />
                  </Field>
                  <Field>
                    <Label htmlFor="quick-email-mhs">Email</Label>
                    <Input
                      id="quick-email-mhs"
                      type="email"
                      placeholder="nama@unpar.ac.id"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      disabled={isSubmitting}
                    />
                  </Field>
                </FieldGroup>
              </TabsContent>

              <TabsContent value="dosen" className="mt-4">
                <FieldGroup className="gap-4">
                  <Field>
                    <Label htmlFor="quick-nama-dosen">Nama Lengkap</Label>
                    <Input
                      id="quick-nama-dosen"
                      placeholder="Masukkan nama lengkap dosen"
                      value={formData.nama_lengkap}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          nama_lengkap: e.target.value,
                        }))
                      }
                      disabled={isSubmitting}
                    />
                  </Field>
                  <Field>
                    <Label htmlFor="quick-nidn">NIDN</Label>
                    <Input
                      id="quick-nidn"
                      placeholder="Contoh: 2000618001"
                      maxLength={10}
                      value={formData.identifier}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          identifier: e.target.value,
                        }))
                      }
                      disabled={isSubmitting}
                    />
                  </Field>
                  <Field>
                    <Label htmlFor="quick-email-dosen">Email</Label>
                    <Input
                      id="quick-email-dosen"
                      type="email"
                      placeholder="dosen@unpar.ac.id"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      disabled={isSubmitting}
                    />
                  </Field>
                </FieldGroup>
              </TabsContent>
            </Tabs>

            {formError && (
              <p className="mt-3 text-xs font-medium text-[#EF4444]">
                {formError}
              </p>
            )}

            <DialogFooter className="mt-5">
              <DialogClose
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="text-[#475569]"
                    disabled={isSubmitting}
                  >
                    Batal
                  </Button>
                }
              />
              <Button
                type="submit"
                variant="primary"
                className="flex items-center gap-1.5"
                disabled={isSubmitting}
              >
                <CheckIcon size={16} />
                {isSubmitting ? "Menyimpan..." : "Simpan Akun"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <CreatedAccountDialog
        account={createdAccount}
        onClose={() => setCreatedAccount(null)}
      />
    </div>
  );
}
