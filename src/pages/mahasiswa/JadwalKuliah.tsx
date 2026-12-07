import {Kalender} from "@/components/calendar/Kalender.tsx";
import {useCallback} from "react";
import type {CardJadwal} from "@/types/cardJadwal.types.ts";
import {apiFetch} from "@/lib/apiFetch.ts";
interface jadwalKuliahResponse{
    kelas:{
        matakuliah:{
            nama_mk:string;
        };
        dosen:{
            pengguna:{
                nama_lengkap:string;
            }
        }
        jadwalKuliah:{
            hari: string;
            jam_mulai:string;
            jam_akhir:string;
            // ruangan:{
            //     nama_ruangan:string;
            // };
        }[];
    }
}
function formatTime(value: string | null | undefined): string {
    if (!value) return "Jam belum tersedia";

    const match = value.match(/(?:T)?(\d{2}):(\d{2})/);
    return match ? `${match[1]}:${match[2]}` : "Jam belum tersedia";
}
async function fetchJadwalKuliah(): Promise<CardJadwal[]> {
    const res=await apiFetch("/api/student/class-schedules")
    if(!res.ok){
        throw new Error(`gagal memuat jadwal kuliah ${res.status}`);
    }
    const data:jadwalKuliahResponse[] = await res.json();
    return data.flatMap((item)=>item.kelas.jadwalKuliah.map((jadwal)=>({
        title:item.kelas.matakuliah.nama_mk,
        participant:item.kelas.dosen.pengguna.nama_lengkap,
        day:jadwal.hari,
        startTime:formatTime(jadwal.jam_mulai),
        endTime:formatTime(jadwal.jam_akhir),
        // room:jadwal.ruangan.nama_ruangan
    })))

}
export default function JadwalKuliah() {
    const loadJadwal = useCallback(
        () => fetchJadwalKuliah(),
        [],
    );
    return(
        <div className="p-8 flex flex-col gap-8">
            <header className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold tracking-wide">Jadwal Kuliah</h1>
                <p className="text-sm text-[#94A3B8] font-medium">Lihat Jadwal Kuliahmu</p>
            </header>
            <main>
                <Kalender fetchSchedules={loadJadwal}/>
            </main>
        </div>
    )
}