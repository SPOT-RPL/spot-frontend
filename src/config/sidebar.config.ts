import type { Role } from "@/context/AuthContext";
import {
  BookBookmark,
  BookOpen,
  BookOpenText,
  CalendarClock,
  CalendarRange,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  Users,
} from "lucide-react";

export interface NavItem {
  label: string;
  path: string;
  icon: any;
}

export const sidebarMenus: Record<Role, NavItem[]> = {
  admin: [
    { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
    {
      label: "Manajemen Mahasiswa",
      path: "/admin/manajemen-mahasiswa",
      icon: GraduationCap,
    },
    { label: "Manajemen Dosen", path: "/admin/manajemen-dosen", icon: Users },
    {
      label: "Manajemen Mata Kuliah",
      path: "/admin/manajemen-matakuliah",
      icon: BookOpen,
    },
    {
      label: "Manajemen Jadwal Ujian",
      path: "/admin/manajemen-jadwal-ujian",
      icon: CalendarClock,
    },
    {
      label: "Pengajuan Pengawas",
      path: "/admin/pengajuan-pengawas",
      icon: ClipboardCheck,
    },
  ],
  student: [
    { label: "Dashboard", path: "/mahasiswa", icon: LayoutDashboard },
    {
      label: "Tugas Besar",
      path: "/mahasiswa/tugas-besar",
      icon: BookOpenText,
    },
    {
      label: "Jadwal Kuliah",
      path: "/mahasiswa/jadwal-kuliah",
      icon: CalendarClock,
    },
    {
      label: "Jadwal Ujian",
      path: "/mahasiswa/jadwal-ujian",
      icon: CalendarClock,
    },
    {
      label: "Mata Kuliah",
      path: "/mahasiswa/mata-kuliah",
      icon: BookBookmark,
    },
  ],
  lecturer: [
    { label: "Dashboard", path: "/dosen", icon: LayoutDashboard },
    {
      label: "Tugas Besar",
      path: "/dosen/tugas-besar",
      icon: BookOpenText,
    },
    {
      label: "Jadwal Mengajar",
      path: "/dosen/jadwal-kuliah",
      icon: CalendarClock,
    },
    {
      label: "Jadwal Ujian",
      path: "/dosen/jadwal-ujian",
      icon: CalendarRange,
    },
  ],
};
