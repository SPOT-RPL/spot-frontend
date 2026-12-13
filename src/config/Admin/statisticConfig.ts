import type { CardItemConfig } from "@/types/Admin/statistics";
import { FolderKanban, GraduationCap, Presentation, Users } from "lucide-react";

export const CARD_ITEMS: CardItemConfig[] = [
  {
    key: "jumlahDosen",
    title: "Total Dosen",
    unit: "Dosen Aktif",
    path: "/admin/manajemen-dosen",
    icon: Users,
  },
  {
    key: "jumlahMahasiswa",
    title: "Total Mahasiswa",
    unit: "Mahasiswa Terdaftar",
    path: "/admin/manajemen-mahasiswa",
    icon: GraduationCap,
  },
  {
    key: "jumlahPresentasi",
    title: "Total Presentasi",
    unit: "Sesi Dijadwalkan",
    path: "/admin/jadwal-presentasi",
    icon: Presentation,
  },
  {
    key: "jumlahTugasBesar",
    title: "Tugas Besar",
    unit: "Tugas Besar Terdaftar",
    path: "/admin/jadwal-presentasi",
    icon: FolderKanban,
  },
];
