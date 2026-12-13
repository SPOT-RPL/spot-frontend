import Card from "@/components/card/Card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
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
  SelectGroup,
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
import {
  formatAdminActivity,
  formatTanggalAktivitasWIB,
} from "@/lib/adminActivityFormat";
import { fetchAllUserActivities } from "@/services/Admin/statisticService";
import type { AdminActivityItem } from "@/types/Admin/statistics";
import { ArrowLeft, Check, Filter, RotateCcw, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";

type RoleFilter = "Semua Role" | "Admin" | "Lecturer" | "Student";

const ROLE_OPTIONS: Array<{
  value: RoleFilter;
  label: string;
  dotClassName: string;
}> = [
  { value: "Semua Role", label: "Semua Role", dotClassName: "bg-gray-400" },
  { value: "Admin", label: "Admin", dotClassName: "bg-blue-500" },
  { value: "Lecturer", label: "Dosen", dotClassName: "bg-amber-500" },
  { value: "Student", label: "Mahasiswa", dotClassName: "bg-emerald-500" },
];

export default function AdminAktivitas() {
  const [activities, setActivities] = useState<AdminActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<RoleFilter>("Semua Role");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const loadActivities = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const data = await fetchAllUserActivities();
      setActivities(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat aktivitas");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadActivities();
  }, [loadActivities]);

  const roleCounts = useMemo(() => {
    return {
      "Semua Role": activities.length,
      Admin: activities.filter((item) => item.pengguna?.role === "Admin").length,
      Lecturer: activities.filter((item) => item.pengguna?.role === "Lecturer")
        .length,
      Student: activities.filter((item) => item.pengguna?.role === "Student")
        .length,
    };
  }, [activities]);

  const filteredActivities = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return activities.filter((item) => {
      const matchesRole =
        selectedRole === "Semua Role" || item.pengguna?.role === selectedRole;

      if (!matchesRole) return false;
      if (!query) return true;

      const formatted = formatAdminActivity(item);
      return [
        formatted.title,
        formatted.detail,
        formatted.actorName,
        formatted.actorEmail,
        item.jenis_aktivitas,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [activities, searchQuery, selectedRole]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredActivities.length / itemsPerPage),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedActivities = filteredActivities.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage,
  );

  return (
    <div className="px-8 py-12 w-full flex flex-col gap-6">
      <div className="flex items-center gap-2 text-xs">
        <Link
          to="/admin"
          className="text-gray-500 hover:text-[#4D77D7] transition-colors"
        >
          Dashboard
        </Link>
        <span className="text-[#CBD5E1]">/</span>
        <span className="text-[#334155] font-medium">Aktivitas Pengguna</span>
      </div>

      <header className="flex items-center justify-between w-full gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#CBD5E1]/60 text-secondary-foreground hover:bg-[#CBD5E1]/40 transition-colors"
            aria-label="Kembali ke Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold">Aktivitas Pengguna</h1>
            <p className="font-semibold text-sm text-gray-400">
              Riwayat seluruh aktivitas pengguna di dalam sistem SPOT
            </p>
          </div>
        </div>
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
                placeholder="Cari aktivitas atau pengguna"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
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
                    <PopoverTitle>Filter Role</PopoverTitle>
                    <PopoverDescription>
                      Pilih role pengguna aktivitas
                    </PopoverDescription>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setSelectedRole("Semua Role");
                      setCurrentPage(1);
                    }}
                    className="font-bold text-xs text-[#4D77D7] uppercase tracking-widest"
                  >
                    RESET
                  </Button>
                </PopoverHeader>
                <div className="w-full bg-gray-200 h-px rounded-sm my-1" />
                <div className="flex w-full gap-0.5 flex-col">
                  {ROLE_OPTIONS.map((option) => {
                    const isSelected = selectedRole === option.value;
                    return (
                      <Button
                        key={option.value}
                        variant="ghost"
                        onClick={() => {
                          setSelectedRole(option.value);
                          setCurrentPage(1);
                        }}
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
                          <div className="font-semibold text-xs text-gray-800">
                            {option.label}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">
                            {roleCounts[option.value]}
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
                      Aktivitas
                    </TableHead>
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      Pengguna
                    </TableHead>
                    <TableHead className="py-4 px-6 text-left font-semibold text-xs text-[#64748B]">
                      Detail
                    </TableHead>
                    <TableHead className="py-4 px-6 text-center font-semibold text-xs text-[#64748B]">
                      Role
                    </TableHead>
                    <TableHead className="py-4 px-6 text-right font-semibold text-xs text-[#64748B]">
                      Waktu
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
                        Memuat log aktivitas...
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <span className="text-sm text-red-500">{error}</span>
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
                      </TableCell>
                    </TableRow>
                  ) : paginatedActivities.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-12 text-center text-sm text-gray-400"
                      >
                        Tidak ada aktivitas yang ditemukan.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedActivities.map((item) => {
                      const {
                        title,
                        detail,
                        actorName,
                        actorEmail,
                        Icon,
                        iconColor,
                        iconBg,
                      } = formatAdminActivity(item);
                      const roleLabel =
                        item.pengguna?.role === "Lecturer"
                          ? "Dosen"
                          : item.pengguna?.role === "Student"
                            ? "Mahasiswa"
                            : item.pengguna?.role || "Sistem";
                      const badgeVariant =
                        item.pengguna?.role === "Admin"
                          ? "blue"
                          : item.pengguna?.role === "Lecturer"
                            ? "yellow"
                            : item.pengguna?.role === "Student"
                              ? "green"
                              : "secondary";

                      return (
                        <TableRow
                          key={item.id_aktivitas}
                          className="border-b border-[#F1F5F9] last:border-0"
                        >
                          <TableCell className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
                              >
                                <Icon className={`w-4 h-4 ${iconColor}`} />
                              </div>
                              <span className="font-semibold text-sm text-[#1E293B]">
                                {title}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-6">
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-[#1E293B]">
                                {actorName}
                              </span>
                              {actorEmail && (
                                <span className="text-xs text-[#64748B]">
                                  {actorEmail}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-6 max-w-xs">
                            <p className="text-xs text-[#475569] truncate" title={detail}>
                              {detail}
                            </p>
                          </TableCell>
                          <TableCell className="py-4 px-6 text-center">
                            <Badge variant={badgeVariant}>{roleLabel}</Badge>
                          </TableCell>
                          <TableCell className="py-4 px-6 text-right text-xs text-[#64748B] whitespace-nowrap">
                            {formatTanggalAktivitasWIB(item.waktu)}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </Card.Content>

          <Card.Footer className="flex flex-col items-center justify-between gap-3 px-5 py-4 sm:flex-row">
            <div className="flex items-center gap-2 text-xs text-gray-500">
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
                <SelectTrigger className="h-8 w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="start">
                  <SelectGroup>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              <span className="whitespace-nowrap">
                dari {filteredActivities.length} data
              </span>
            </div>

            <Pagination className="mx-0 w-fit">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage((p) => Math.max(1, p - 1));
                    }}
                    className={
                      safePage === 1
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
                        isActive={page === safePage}
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(page);
                        }}
                        className="cursor-pointer"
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
                      safePage === totalPages
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </Card.Footer>
        </Card>
      </section>
    </div>
  );
}
