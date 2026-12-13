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
import { cn, isAccountActive } from "@/lib/utils";
import { fetchDosen } from "@/services/Admin/dosenService";
import {
  approvePengajuanPengawas,
  fetchPengajuanPengawas,
} from "@/services/Admin/pengajuanPengawasService";
import type { DosenResponse } from "@/types/Admin/dosen";
import type {
  PengajuanPengawasItem,
  TicketStatus,
} from "@/types/Admin/pengajuanPengawas";
import {
  Check,
  CheckCircle2,
  ChevronsUpDown,
  Clock,
  Eye,
  FileWarning,
  Filter,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

type TicketStatusFilter = "Semua Status" | TicketStatus;
type SortField = "dosen" | "matakuliah" | "status";

const DECLINED_STORAGE_KEY = "spot_declined_lecturer_reports";

function loadDeclinedReportIds(): number[] {
  try {
    const raw = window.localStorage.getItem(DECLINED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is number => typeof id === "number")
      : [];
  } catch {
    return [];
  }
}

const STATUS_BADGE_MAP: Record<
  TicketStatus,
  { label: string; className: string; dotClassName: string }
> = {
  Pending: {
    label: "Pending",
    className: "bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]",
    dotClassName: "bg-[#F59E0B]",
  },
  Approved: {
    label: "Approved",
    className: "bg-[#ECFDF5] text-[#10B981] border-[#A7F3D0]",
    dotClassName: "bg-[#10B981]",
  },
  Declined: {
    label: "Declined",
    className: "bg-[#FEF2F2] text-[#EF4444] border-[#FECACA]",
    dotClassName: "bg-[#EF4444]",
  },
};

const FILTER_OPTIONS: {
  value: TicketStatusFilter;
  dotClassName: string;
  labelClassName: string;
}[] = [
  {
    value: "Semua Status",
    dotClassName: "bg-gray-400",
    labelClassName: "text-gray-900",
  },
  {
    value: "Pending",
    dotClassName: "bg-yellow-500",
    labelClassName: "text-gray-700",
  },
  {
    value: "Approved",
    dotClassName: "bg-green-500",
    labelClassName: "text-gray-700",
  },
  {
    value: "Declined",
    dotClassName: "bg-red-500",
    labelClassName: "text-gray-700",
  },
];

function formatTanggalUjian(tanggal: string) {
  const parsed = new Date(tanggal);
  if (Number.isNaN(parsed.getTime())) return tanggal || "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export default function PengajuanPengawas() {
  const [rawTickets, setRawTickets] = useState<PengajuanPengawasItem[]>([]);
  const [lecturers, setLecturers] = useState<DosenResponse[]>([]);
  const [declinedIds, setDeclinedIds] = useState<number[]>(loadDeclinedReportIds);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] =
    useState<TicketStatusFilter>("Semua Status");
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const [detailTicket, setDetailTicket] =
    useState<PengajuanPengawasItem | null>(null);
  const [selectedReplacementNidn, setSelectedReplacementNidn] = useState("");
  const [confirmState, setConfirmState] = useState<{
    ticket: PengajuanPengawasItem;
    action: "Approved" | "Declined";
    replacementNidn: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const [reports, dosenList] = await Promise.all([
        fetchPengajuanPengawas(),
        fetchDosen().catch(() => [] as DosenResponse[]),
      ]);
      setRawTickets(reports);
      setLecturers(dosenList);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchPengajuanPengawas(),
      fetchDosen().catch(() => [] as DosenResponse[]),
    ])
      .then(([reports, dosenList]) => {
        if (!active) return;
        setRawTickets(reports);
        setLecturers(dosenList);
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
    for (const dosen of lecturers) {
      const nidn = (dosen.nidn || "").trim();
      if (nidn) {
        map.set(nidn, dosen.nama_lengkap);
      }
    }
    return map;
  }, [lecturers]);

  const tickets = useMemo<PengajuanPengawasItem[]>(() => {
    return rawTickets.map((item) => {
      const status: TicketStatus =
        item.status === "Approved"
          ? "Approved"
          : declinedIds.includes(item.id_report)
            ? "Declined"
            : "Pending";

      const assignedNidn =
        status === "Approved"
          ? item.jadwalUjian.nidnDosenPengawas
          : item.nidnPengganti;
      const assignedName =
        lecturerNameByNidn.get(assignedNidn) ||
        (assignedNidn === item.nidnPengganti
          ? item.pengganti.nama_lengkap
          : "-");

      return {
        ...item,
        status,
        nidnPengganti: assignedNidn,
        pengganti: { nama_lengkap: assignedName },
      };
    });
  }, [rawTickets, declinedIds, lecturerNameByNidn]);

  const statusCounts = useMemo(
    () => ({
      "Semua Status": tickets.length,
      Pending: tickets.filter((t) => t.status === "Pending").length,
      Approved: tickets.filter((t) => t.status === "Approved").length,
      Declined: tickets.filter((t) => t.status === "Declined").length,
    }),
    [tickets],
  );

  const filteredTickets = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return tickets.filter((item) => {
      const matchesStatus =
        selectedStatus === "Semua Status" || item.status === selectedStatus;
      const matchesSearch =
        !query ||
        [
          item.nidn,
          item.dosen.nama_lengkap,
          item.nidnPengganti,
          item.pengganti.nama_lengkap,
          item.matakuliah.kode_mk,
          item.matakuliah.nama_mk,
          item.jadwalUjian.nama_ruangan,
        ].some((val) => val.toLowerCase().includes(query));

      return matchesStatus && matchesSearch;
    });
  }, [tickets, searchQuery, selectedStatus]);

  const sortedTickets = useMemo(() => {
    if (!sortField) return filteredTickets;

    return [...filteredTickets].sort((a, b) => {
      let valA = "";
      let valB = "";

      if (sortField === "dosen") {
        valA = a.dosen.nama_lengkap.toLowerCase();
        valB = b.dosen.nama_lengkap.toLowerCase();
      } else if (sortField === "matakuliah") {
        valA = a.matakuliah.nama_mk.toLowerCase();
        valB = b.matakuliah.nama_mk.toLowerCase();
      } else if (sortField === "status") {
        valA = a.status.toLowerCase();
        valB = b.status.toLowerCase();
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredTickets, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const getReplacementOptions = (ticket: PengajuanPengawasItem) => {
    const options = lecturers
      .filter((d) => {
        const nidn = (d.nidn || "").trim();
        return nidn && nidn !== ticket.nidn && isAccountActive(d.status);
      })
      .map((d) => ({
        nidn: (d.nidn || "").trim(),
        nama_lengkap: d.nama_lengkap,
      }));

    if (
      ticket.nidnPengganti &&
      !options.some((opt) => opt.nidn === ticket.nidnPengganti)
    ) {
      options.unshift({
        nidn: ticket.nidnPengganti,
        nama_lengkap: ticket.pengganti.nama_lengkap,
      });
    }

    return options;
  };

  const handleOpenDetail = (item: PengajuanPengawasItem) => {
    setDetailTicket(item);
    setSelectedReplacementNidn(item.nidnPengganti);
  };

  const handleOpenConfirm = (
    ticket: PengajuanPengawasItem,
    action: "Approved" | "Declined",
    replacementNidn?: string,
  ) => {
    setActionError(null);
    setConfirmState({
      ticket,
      action,
      replacementNidn: replacementNidn || ticket.nidnPengganti,
    });
  };

  const handleConfirmAction = async () => {
    if (!confirmState) return;
    const { ticket, action, replacementNidn } = confirmState;

    if (action === "Declined") {
      const nextDeclined = declinedIds.includes(ticket.id_report)
        ? declinedIds
        : [...declinedIds, ticket.id_report];
      setDeclinedIds(nextDeclined);
      try {
        window.localStorage.setItem(
          DECLINED_STORAGE_KEY,
          JSON.stringify(nextDeclined),
        );
      } catch {
        // ignore storage quota errors
      }
      setDetailTicket(null);
      setConfirmState(null);
      return;
    }

    if (!replacementNidn.trim()) {
      setActionError("Pilih dosen pengganti terlebih dahulu.");
      return;
    }

    try {
      setIsSubmitting(true);
      setActionError(null);
      await approvePengajuanPengawas(ticket, replacementNidn);
      setConfirmState(null);
      setDetailTicket(null);
      await loadData();
    } catch (err: unknown) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Tidak dapat menyetujui pengajuan pengawas.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const summaryCards = [
    {
      label: "Total Pengajuan",
      value: statusCounts["Semua Status"],
      unit: "Ticket Masuk",
      icon: FileWarning,
    },
    {
      label: "Menunggu",
      value: statusCounts.Pending,
      unit: "Perlu Keputusan",
      icon: Clock,
    },
    {
      label: "Disetujui",
      value: statusCounts.Approved,
      unit: "Ticket Approved",
      icon: CheckCircle2,
    },
    {
      label: "Ditolak",
      value: statusCounts.Declined,
      unit: "Ticket Declined",
      icon: XCircle,
    },
  ];

  const detailReplacementOptions = detailTicket
    ? getReplacementOptions(detailTicket)
    : [];
  const confirmReplacementOptions = confirmState
    ? getReplacementOptions(confirmState.ticket)
    : [];

  return (
    <div className="px-8 py-12 w-full flex flex-col gap-6">
      <header className="flex items-center justify-between w-full">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">Pengajuan Pengawas</h1>
          <p className="font-semibold text-sm text-gray-400">
            Kelola ticket dosen yang mengajukan pergantian pengawas ujian
          </p>
        </div>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {summaryCards.map((card) => {
          const IconComponent = card.icon;
          return (
            <Card key={card.label}>
              <Card.Content className="p-3 gap-2">
                <div className="flex justify-between items-center w-full">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#545454]">
                    {card.label}
                  </span>
                  <div className="w-8 h-8 flex justify-center items-center bg-[#E2E8F0] rounded-lg text-[#475569]">
                    <IconComponent size={18} />
                  </div>
                </div>
                <div className="text-4xl font-extrabold text-[#1E1E1E]">
                  {card.value}
                </div>
                <div className="text-xs font-medium text-[#757575]">
                  {card.unit}
                </div>
              </Card.Content>
            </Card>
          );
        })}
      </section>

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
                placeholder="Cari Dosen, NIDN, atau Matkul"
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
                      Pilih Status Pengajuan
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
                <div className="w-full bg-gray-200 h-px rounded-sm my-1" />
                <div className="flex w-full gap-0.5 flex-col">
                  {FILTER_OPTIONS.map((option) => {
                    const isSelected = selectedStatus === option.value;
                    return (
                      <Button
                        key={option.value}
                        variant="ghost"
                        onClick={() => setSelectedStatus(option.value)}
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
                          <div
                            className={`font-semibold text-xs ${option.labelClassName}`}
                          >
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
                      <button
                        type="button"
                        onClick={() => handleSort("dosen")}
                        className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                      >
                        Dosen Pengaju
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </button>
                    </TableHead>
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      <button
                        type="button"
                        onClick={() => handleSort("matakuliah")}
                        className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                      >
                        Mata Kuliah & Jadwal
                        <ChevronsUpDown size={14} className="text-[#94A3B8]" />
                      </button>
                    </TableHead>
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      Dosen Pengganti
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
                        Memuat data pengajuan pengawas...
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
                  ) : sortedTickets.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-12 text-center text-sm text-gray-400"
                      >
                        Data pengajuan pengawas tidak ditemukan.
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedTickets.map((item) => {
                      const badge = STATUS_BADGE_MAP[item.status];
                      return (
                        <TableRow
                          key={item.id_report}
                          className="border-b border-[#F1F5F9] hover:bg-slate-50/50"
                        >
                          <TableCell className="py-5 px-6 text-left">
                            <div className="flex flex-col">
                              <span className="font-semibold text-sm text-[#1E293B]">
                                {item.dosen.nama_lengkap}
                              </span>
                              <span className="text-xs text-[#64748B]">
                                NIDN: {item.nidn}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-5 px-6 text-left">
                            <div className="flex flex-col">
                              <span className="font-medium text-sm text-[#1E293B]">
                                {item.matakuliah.nama_mk}
                              </span>
                              <span className="text-xs text-[#64748B]">
                                {item.matakuliah.kode_mk} &bull;{" "}
                                {formatTanggalUjian(item.jadwalUjian.tanggal)} (
                                {item.jadwalUjian.jam_mulai} -{" "}
                                {item.jadwalUjian.jam_selesai}) &bull;{" "}
                                {item.jadwalUjian.nama_ruangan}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-5 px-6 text-left">
                            <div className="flex flex-col">
                              <span className="font-medium text-sm text-[#1E293B]">
                                {item.pengganti.nama_lengkap}
                              </span>
                              <span className="text-xs text-[#64748B]">
                                NIDN: {item.nidnPengganti || "-"}
                              </span>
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
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                title="Lihat Detail"
                                onClick={() => handleOpenDetail(item)}
                                className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#4D77D7] hover:bg-slate-100 transition-colors cursor-pointer"
                              >
                                <Eye size={17} />
                              </button>
                              {item.status === "Pending" && (
                                <>
                                  <button
                                    type="button"
                                    title="Approve Pengajuan"
                                    onClick={() =>
                                      handleOpenConfirm(item, "Approved")
                                    }
                                    className="p-1.5 rounded-lg text-[#10B981] hover:bg-[#ECFDF5] transition-colors cursor-pointer"
                                  >
                                    <Check size={17} />
                                  </button>
                                  <button
                                    type="button"
                                    title="Decline Pengajuan"
                                    onClick={() =>
                                      handleOpenConfirm(item, "Declined")
                                    }
                                    className="p-1.5 rounded-lg text-[#EF4444] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                                  >
                                    <X size={17} />
                                  </button>
                                </>
                              )}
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
        open={Boolean(detailTicket)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setDetailTicket(null);
        }}
      >
        <DialogContent>
          {detailTicket && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2.5">
                  <DialogTitle>
                    Detail Ticket #{detailTicket.id_report}
                  </DialogTitle>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
                      STATUS_BADGE_MAP[detailTicket.status].className,
                    )}
                  >
                    <span
                      className={cn(
                        "w-1.5 h-1.5 rounded-full",
                        STATUS_BADGE_MAP[detailTicket.status].dotClassName,
                      )}
                    />
                    {STATUS_BADGE_MAP[detailTicket.status].label}
                  </span>
                </div>
                <DialogDescription>
                  Detail pengajuan pergantian pengawas ujian.
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-3 text-sm">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col gap-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Dosen Pengaju
                  </span>
                  <span className="font-semibold text-[#1E293B]">
                    {detailTicket.dosen.nama_lengkap}
                  </span>
                  <span className="text-xs text-[#64748B]">
                    NIDN: {detailTicket.nidn}
                  </span>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col gap-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Mata Kuliah & Jadwal Ujian
                  </span>
                  <span className="font-semibold text-[#1E293B]">
                    {detailTicket.matakuliah.nama_mk} (
                    {detailTicket.matakuliah.kode_mk})
                  </span>
                  <span className="text-xs text-[#64748B]">
                    {formatTanggalUjian(detailTicket.jadwalUjian.tanggal)} &bull;{" "}
                    {detailTicket.jadwalUjian.jam_mulai} -{" "}
                    {detailTicket.jadwalUjian.jam_selesai} &bull;{" "}
                    {detailTicket.jadwalUjian.nama_ruangan}
                  </span>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 flex flex-col gap-2">
                  <Label className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Dosen Pengganti
                  </Label>
                  {detailTicket.status === "Pending" ? (
                    <Select
                      value={selectedReplacementNidn}
                      onValueChange={(value) => {
                        if (value) setSelectedReplacementNidn(value);
                      }}
                    >
                      <SelectTrigger className="w-full h-9">
                        <SelectValue placeholder="Pilih Dosen Pengganti">
                          {detailReplacementOptions.find(
                            (opt) => opt.nidn === selectedReplacementNidn,
                          )?.nama_lengkap || detailTicket.pengganti.nama_lengkap}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {detailReplacementOptions.map((opt) => (
                          <SelectItem key={opt.nidn} value={opt.nidn}>
                            {opt.nama_lengkap} ({opt.nidn})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="flex flex-col">
                      <span className="font-semibold text-[#1E293B]">
                        {detailTicket.pengganti.nama_lengkap}
                      </span>
                      <span className="text-xs text-[#64748B]">
                        NIDN: {detailTicket.nidnPengganti}
                      </span>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col gap-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Alasan Pengajuan
                  </span>
                  <p className="text-sm text-[#334155] whitespace-pre-line leading-relaxed">
                    {detailTicket.alasan || "Tidak ada alasan yang dilampirkan."}
                  </p>
                </div>
              </div>

              <DialogFooter>
                <DialogClose
                  render={
                    <Button variant="outline" className="text-[#475569]">
                      Tutup
                    </Button>
                  }
                />
                {detailTicket.status === "Pending" && (
                  <>
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() =>
                        handleOpenConfirm(detailTicket, "Declined")
                      }
                    >
                      <X size={16} />
                      Decline
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() =>
                        handleOpenConfirm(
                          detailTicket,
                          "Approved",
                          selectedReplacementNidn,
                        )
                      }
                    >
                      <Check size={16} />
                      Approve
                    </Button>
                  </>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(confirmState)}
        onOpenChange={(isOpen) => {
          if (!isOpen && !isSubmitting) {
            setConfirmState(null);
            setActionError(null);
          }
        }}
      >
        <AlertDialogContent className="sm:max-w-md p-6">
          {confirmState && (
            <>
              <AlertDialogHeader>
                <AlertDialogMedia
                  className={
                    confirmState.action === "Approved"
                      ? "bg-[#ECFDF5] text-[#10B981]"
                      : "bg-[#FEF2F2] text-[#EF4444]"
                  }
                >
                  {confirmState.action === "Approved" ? (
                    <CheckCircle2 />
                  ) : (
                    <XCircle />
                  )}
                </AlertDialogMedia>
                <AlertDialogTitle>
                  {confirmState.action === "Approved"
                    ? "Setujui Pengajuan Pengawas?"
                    : "Tolak Pengajuan Pengawas?"}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Pengajuan ticket #{confirmState.ticket.id_report} dari{" "}
                  <strong>{confirmState.ticket.dosen.nama_lengkap}</strong> untuk
                  mata kuliah{" "}
                  <strong>{confirmState.ticket.matakuliah.nama_mk}</strong> akan
                  diubah statusnya menjadi{" "}
                  <strong>{confirmState.action}</strong>.
                </AlertDialogDescription>
              </AlertDialogHeader>

              {confirmState.action === "Approved" && (
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-bold text-[#334155]">
                    DOSEN PENGGANTI
                  </Label>
                  <Select
                    value={confirmState.replacementNidn}
                    onValueChange={(value) => {
                      if (value) {
                        setConfirmState((prev) =>
                          prev ? { ...prev, replacementNidn: value } : null,
                        );
                      }
                    }}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="w-full h-9">
                      <SelectValue placeholder="Pilih Dosen Pengganti">
                        {confirmReplacementOptions.find(
                          (opt) => opt.nidn === confirmState.replacementNidn,
                        )?.nama_lengkap ||
                          confirmState.ticket.pengganti.nama_lengkap}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {confirmReplacementOptions.map((opt) => (
                        <SelectItem key={opt.nidn} value={opt.nidn}>
                          {opt.nama_lengkap} ({opt.nidn})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {actionError && (
                <p className="text-xs font-medium text-[#EF4444]">
                  {actionError}
                </p>
              )}

              <AlertDialogFooter className="-mx-6 -mb-6 mt-1 px-6 py-4">
                <AlertDialogCancel disabled={isSubmitting}>
                  Batal
                </AlertDialogCancel>
                <Button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmAction}
                  className={
                    confirmState.action === "Approved"
                      ? "bg-[#4D77D7] text-white hover:bg-[#4D77D7]/90"
                      : "bg-[#EF4444] text-white hover:bg-[#DC2626]"
                  }
                >
                  {isSubmitting
                    ? "Memproses..."
                    : confirmState.action === "Approved"
                      ? "Ya, Approve"
                      : "Ya, Decline"}
                </Button>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
