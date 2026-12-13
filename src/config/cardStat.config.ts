import type {getCardConfig, CardConfig, UserRole} from "@/types/CardStat.types.ts";
import { PiStudent,PiChalkboardLight, PiPresentationLight } from "react-icons/pi";
import { BookText } from "lucide-react";
class AdminCardStat implements getCardConfig{
    getConfig(): CardConfig {
        return{
            role:"Admin",
            cards:[
                {
                    title:"BANYAK DOSEN",
                    statistic:30,
                    unit:"Dosen Terdaftar",
                    icon: PiChalkboardLight,
                    path:"/admin/manajemen-dosen"
                },
                {
                    title:"BANYAK MAHASISWA",
                    statistic:30,
                    unit:"Mahasiswa Terdaftar",
                    icon: PiStudent,
                    path:"/admin/manajemen-mahasiswa"
                },
                {
                    title:"PRESENTASI TERJADWAL",
                    statistic:20,
                    unit:"Mata Kuliah",
                    icon: PiPresentationLight,
                    path:"/admin/manajemen-matakuliah"
                },
                {
                    title:"BANYAK TUGAS BESAR",
                    statistic:5,
                    unit:"Tugas Besar",
                    icon: BookText,
                    path:"/admin/jadwal-presentasi"
                }

            ]
        }
    }
}
class MahasiswaCardStat implements getCardConfig{
    getConfig(): CardConfig {
        return{
            role:"Mahasiswa",
            cards:[
                {
                    title:"MATA KULIAH AKTIF",
                    statistic:0,
                    unit:"Mata Kuliah",
                    icon: PiChalkboardLight,
                    statKey:"mataKuliahAktif",
                    path:"/mahasiswa/mata-kuliah"
                },
                {
                    title:"TUGAS BESAR",
                    statistic:0,
                    unit:"Mata Kuliah",
                    statKey:"tugasBesarAktif",
                    icon: PiStudent,
                    path:"/mahasiswa/tugas-besar"
                },
                {
                    title:"PRESENTASI TERJADWAL",
                    statistic:0,
                    unit:"Presentasi",
                    statKey:"presentasiTerjadwal",
                    icon: BookText,
                    path:"/mahasiswa/tugas-besar"
                },
                {
                    title:"KELOMPOK TUGAS BESAR",
                    statistic:"",
                    unit:"Tugas Besar",
                    statKey:"kelompokDiikuti",
                    icon: BookText,
                    path:"/mahasiswa/tugas-besar"
                }
            ]
        }
    }
}
class DosenCardStat implements getCardConfig{
    getConfig(): CardConfig {
        return{
            role:"Dosen",
            cards:[
                {
                    title:"MATA KULIAH AKTIF",
                    statistic:30,
                    unit:"Mata Kuliah",
                    icon: PiChalkboardLight,
                    path:"/dosen/jadwal-kuliah"
                },
                {
                    title:"TUGAS BESAR",
                        statistic:30,
                    unit:"Mata Kuliah",
                    icon: PiStudent,
                    path:"/dosen/tugas-besar"
                },
                {
                    title:"PRESENTASI TERJADWAL",
                    statistic:20,
                    unit:"Presentasi",
                    icon: BookText,
                    path:"/dosen#presentasi-terjadwal"
                },
            ]
        }
    }
}
const cardRegistry: Record<UserRole, getCardConfig>={
    Admin: new AdminCardStat(),
    Dosen: new DosenCardStat(),
    Mahasiswa: new MahasiswaCardStat()
}
export function getCard(role: UserRole): CardConfig {
    return cardRegistry[role].getConfig();
}
