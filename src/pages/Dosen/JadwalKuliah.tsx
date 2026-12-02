import { Kalender } from "@/components/calendar/Kalender.tsx";
import { useCallback } from "react";
import type { CardJadwal } from "@/types/cardJadwal.types.ts";

const DOSEN_LOGIN_DUMMY = "Vania Natali S.Kom., M.T.";

const dummyJadwalDosen: CardJadwal[] = [
  {
    title: "Manajemen Proyek",
    participant: DOSEN_LOGIN_DUMMY,
    day: "Senin",
    startTime: "09:30",
    endTime: "10:30",
    room: "Ruang 301",
  },  
  {
    title: "Manajemen Proyek",
    participant: DOSEN_LOGIN_DUMMY,
    day: "Selasa",
    startTime: "08:30",
    endTime: "09:30",
    room: "Ruang 204",
  },
  {
    title: "Manajemen Proyek",
    participant: DOSEN_LOGIN_DUMMY,
    day: "Kamis",
    startTime: "13:00",
    endTime: "15:00",
    room: "Lab Komputer 1",
  },
  {
    title: "Manajemen Proyek",
    participant: DOSEN_LOGIN_DUMMY,
    day: "Jumat",
    startTime: "09:00",
    endTime: "11:00",
    room: "Lab Komputer 2",
  },
];

export default function JadwalMengajar() {
  const loadJadwal = useCallback(async (): Promise<CardJadwal[]> => {
    return dummyJadwalDosen;
  }, []);

  return (
    <div className="p-8 flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-wide">Jadwal Mengajar</h1>
      </header>

      <main>
        <Kalender fetchSchedules={loadJadwal} />
      </main>
    </div>
  );
}
