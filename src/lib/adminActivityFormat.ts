import {
  Activity,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  CalendarX2,
  ClipboardCheck,
  FolderKanban,
  KeyRound,
  LogIn,
  LogOut,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  UserRoundPen,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { BadgeVariant } from "@/components/ui/badge";
import type { AdminActivityItem, StatusTugasBesar } from "@/types/Admin/statistics";

export interface FormattedActivity {
  title: string;
  detail: string;
  actorName: string;
  actorEmail: string;
  Icon: LucideIcon;
  iconColor: string;
  iconBg: string;
}

const ACTIVITY_STYLE_MAP: Record<
  string,
  {
    getTitle: (actor: string) => string;
    getDetail?: (actor: string, email: string, rawDetail: string) => string;
    Icon: LucideIcon;
    iconColor: string;
    iconBg: string;
  }
> = {
  "Logged In": {
    getTitle: (actor) => `${actor} masuk ke sistem`,
    getDetail: (_actor, email) => (email ? `${email} logged in` : "Sesi login tercatat"),
    Icon: LogIn,
    iconColor: "text-emerald-700",
    iconBg: "bg-emerald-100",
  },
  "Logged Out": {
    getTitle: (actor) => `${actor} keluar dari sistem`,
    getDetail: (_actor, email) => (email ? `${email} logged out` : "Sesi logout tercatat"),
    Icon: LogOut,
    iconColor: "text-rose-600",
    iconBg: "bg-rose-100",
  },
  "Changed Password": {
    getTitle: (actor) => `${actor} mengubah kata sandi`,
    Icon: KeyRound,
    iconColor: "text-amber-700",
    iconBg: "bg-amber-100",
  },
  "Created Student Account": {
    getTitle: () => "Menambahkan akun mahasiswa",
    Icon: UserPlus,
    iconColor: "text-blue-700",
    iconBg: "bg-blue-100",
  },
  "Updated Student Data": {
    getTitle: () => "Memperbarui data mahasiswa",
    Icon: UserRoundPen,
    iconColor: "text-emerald-700",
    iconBg: "bg-emerald-100",
  },
  "Delete Student Account": {
    getTitle: () => "Menghapus akun mahasiswa",
    Icon: UserMinus,
    iconColor: "text-red-700",
    iconBg: "bg-red-100",
  },
  "Created Lecturer Account": {
    getTitle: () => "Menambahkan akun dosen",
    Icon: UserPlus,
    iconColor: "text-blue-700",
    iconBg: "bg-blue-100",
  },
  "Updated Lecturer Data": {
    getTitle: () => "Memperbarui data dosen",
    Icon: UserRoundPen,
    iconColor: "text-emerald-700",
    iconBg: "bg-emerald-100",
  },
  "Delete Lecturer Account": {
    getTitle: () => "Menghapus akun dosen",
    Icon: UserMinus,
    iconColor: "text-red-700",
    iconBg: "bg-red-100",
  },
  "Created Course": {
    getTitle: () => "Menambahkan mata kuliah",
    Icon: BookOpen,
    iconColor: "text-indigo-700",
    iconBg: "bg-indigo-100",
  },
  "Delete Course": {
    getTitle: () => "Menghapus mata kuliah",
    Icon: Trash2,
    iconColor: "text-red-700",
    iconBg: "bg-red-100",
  },
  "Created Exam Schedule": {
    getTitle: () => "Menambahkan jadwal ujian",
    Icon: CalendarClock,
    iconColor: "text-blue-700",
    iconBg: "bg-blue-100",
  },
  "Updated Exam Schedule": {
    getTitle: () => "Memperbarui jadwal ujian",
    Icon: CalendarCheck,
    iconColor: "text-amber-700",
    iconBg: "bg-amber-100",
  },
  "Delete Exam Schedule": {
    getTitle: () => "Menghapus jadwal ujian",
    Icon: CalendarX2,
    iconColor: "text-red-700",
    iconBg: "bg-red-100",
  },
  "Updated Lecturer Report": {
    getTitle: () => "Memperbarui pengajuan pengawas",
    Icon: ClipboardCheck,
    iconColor: "text-emerald-700",
    iconBg: "bg-emerald-100",
  },
  "Request Supervisor Change": {
    getTitle: (actor) => `${actor} mengajukan pergantian pengawas`,
    Icon: UserCheck,
    iconColor: "text-amber-700",
    iconBg: "bg-amber-100",
  },
  "Created Project": {
    getTitle: (actor) => `${actor} membuat tugas besar`,
    Icon: FolderKanban,
    iconColor: "text-blue-700",
    iconBg: "bg-blue-100",
  },
  "Updated Project Details": {
    getTitle: (actor) => `${actor} memperbarui tugas besar`,
    Icon: FolderKanban,
    iconColor: "text-amber-700",
    iconBg: "bg-amber-100",
  },
  "Deleted Project": {
    getTitle: (actor) => `${actor} menghapus tugas besar`,
    Icon: Trash2,
    iconColor: "text-red-700",
    iconBg: "bg-red-100",
  },
  "Scheduled Presentation": {
    getTitle: (actor) => `${actor} menjadwalkan presentasi`,
    Icon: CalendarCheck,
    iconColor: "text-blue-700",
    iconBg: "bg-blue-100",
  },
  "Deleted Presentation Schedule": {
    getTitle: (actor) => `${actor} membatalkan jadwal presentasi`,
    Icon: CalendarX2,
    iconColor: "text-red-700",
    iconBg: "bg-red-100",
  },
  "Added Group Member": {
    getTitle: (actor) => `${actor} memperbarui anggota kelompok`,
    Icon: UsersRound,
    iconColor: "text-blue-700",
    iconBg: "bg-blue-100",
  },
  "Added Student to Group": {
    getTitle: (actor) => `${actor} menambahkan anggota kelompok`,
    Icon: UsersRound,
    iconColor: "text-blue-700",
    iconBg: "bg-blue-100",
  },
  "Joined Project Group": {
    getTitle: (actor) => `${actor} bergabung ke kelompok`,
    Icon: UsersRound,
    iconColor: "text-[#4D77D7]",
    iconBg: "bg-[#3B82F6]/20",
  },
  "Join Group": {
    getTitle: (actor) => `${actor} bergabung ke kelompok`,
    Icon: UsersRound,
    iconColor: "text-[#4D77D7]",
    iconBg: "bg-[#3B82F6]/20",
  },
  "Bergabung Kelompok": {
    getTitle: (actor) => `${actor} bergabung ke kelompok`,
    Icon: UsersRound,
    iconColor: "text-[#4D77D7]",
    iconBg: "bg-[#3B82F6]/20",
  },
  "Updated profile": {
    getTitle: (actor) => `${actor} mengambil mata kuliah`,
    Icon: BookOpen,
    iconColor: "text-[#5C9371]",
    iconBg: "bg-[#5C9371]/25",
  },
  "Pengambilan Mata Kuliah": {
    getTitle: (actor) => `${actor} mengambil mata kuliah`,
    Icon: BookOpen,
    iconColor: "text-[#5C9371]",
    iconBg: "bg-[#5C9371]/25",
  },
};

function normalizeDetail(detail?: string | null): string {
  if (!detail) return "-";
  return detail
    .replace(/\r?\n-\s*/g, " · ")
    .replace(/\r?\n/g, " · ")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatAdminActivity(item: AdminActivityItem): FormattedActivity {
  const actorName = item.pengguna?.nama_lengkap?.trim() || "Sistem";
  const actorEmail = item.pengguna?.email?.trim() || "";
  const rawDetail = normalizeDetail(item.detail);
  const mapper = ACTIVITY_STYLE_MAP[item.jenis_aktivitas];

  if (mapper) {
    return {
      title: mapper.getTitle(actorName),
      detail: mapper.getDetail
        ? mapper.getDetail(actorName, actorEmail, rawDetail)
        : rawDetail,
      actorName,
      actorEmail,
      Icon: mapper.Icon,
      iconColor: mapper.iconColor,
      iconBg: mapper.iconBg,
    };
  }

  return {
    title: item.jenis_aktivitas || "Aktivitas Sistem",
    detail: rawDetail,
    actorName,
    actorEmail,
    Icon: Activity,
    iconColor: "text-blue-700",
    iconBg: "bg-blue-100",
  };
}

export function formatTanggalAktivitasWIB(waktu: string): string {
  const tanggal = new Date(waktu);
  if (Number.isNaN(tanggal.getTime())) return waktu || "-";

  const tanggalIndonesia = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(tanggal);

  const jamIndonesia = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Jakarta",
  }).format(tanggal);

  return `${tanggalIndonesia} - ${jamIndonesia} WIB`;
}

export function formatTanggalPresentasi(tanggalStr: string): string {
  const tanggal = new Date(tanggalStr);
  if (Number.isNaN(tanggal.getTime())) return tanggalStr || "-";

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(tanggal);
}

export const TUGAS_BESAR_BADGE_MAP: Record<
  StatusTugasBesar,
  { badge: BadgeVariant; dotColor: string }
> = {
  Pendaftaran: { badge: "yellow", dotColor: "bg-yellow-600" },
  Penjadwalan: { badge: "blue", dotColor: "bg-blue-600" },
  Presentasi: { badge: "blue", dotColor: "bg-blue-600" },
  Selesai: { badge: "green", dotColor: "bg-green-600" },
};
