import { Kalender } from "@/components/calendar/Kalender.tsx";
import { useCallback } from "react";
import { fetchJadwal } from "@/services/Dosen/jadwal";
export default function JadwalMengajar() {
  const loadJadwal = useCallback(() => fetchJadwal(), []);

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
