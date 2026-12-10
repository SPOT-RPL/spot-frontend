export type UserRole = "Admin" | "Dosen"| "Mahasiswa";
import type { LucideIcon } from "lucide-react";
import type { IconType } from "react-icons";
export type studentStatKey=
    | "mataKuliahAktif"
    | "tugasBesarAktif"
    | "presentasiTerjadwal"
    | "kelompokDiikuti";
export interface CardDetails {
    title:string;
    statistic: number|string;
    unit:string;
    statKey?:studentStatKey
    icon:IconType|LucideIcon;
    path?: string;
}
export interface CardConfig {
    role: UserRole;
    cards: CardDetails[];
}
export interface getCardConfig {
    getConfig(): CardConfig;
}