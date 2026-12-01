import {
  KalenderTubes,
  type ModalJadwal,
} from "@/components/calendar/KalenderTubes.tsx";
import { useCallback, useState } from "react";
import type { CardJadwal } from "@/types/cardJadwal.types.ts";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowRight, TriangleAlert, CalendarPlus } from "lucide-react";

const dummyJadwalMahasiswa: CardJadwal[] = [
  {
    title: "Basis Data",
    participant: "Kumara Ivan Anuraga",
    day: "Senin",
    startTime: "08:00",
    endTime: "10:00",
    room: "Ruang 301",
  },
  {
    title: "Pemrograman Berbasis Web",
    participant: "Kumara Ivan Anuraga",
    day: "Selasa",
    startTime: "10:00",
    endTime: "12:00",
    room: "Lab Komputer 1",
  },
  {
    title: "Sistem Operasi",
    participant: "Kumara Ivan Anuraga",
    day: "Rabu",
    startTime: "09:00",
    endTime: "11:00",
    room: "Ruang 204",
  },
  {
    title: "Keamanan Informasi",
    participant: "Kumara Ivan Anuraga",
    day: "Kamis",
    startTime: "13:00",
    endTime: "15:00",
    room: "Ruang 305",
  },
  {
    title: "Matematika Diskrit",
    participant: "Muhammad Farrel Putra Rifani",
    day: "Senin",
    startTime: "09:00",
    endTime: "11:00",
    room: "Ruang 302",
  },
  {
    title: "Pemrograman Berbasis Web",
    participant: "Muhammad Farrel Putra Rifani",
    day: "Selasa",
    startTime: "10:30",
    endTime: "12:30",
    room: "Lab Komputer 2",
  },
  {
    title: "Sistem Operasi",
    participant: "Muhammad Farrel Putra Rifani",
    day: "Rabu",
    startTime: "13:00",
    endTime: "15:00",
    room: "Ruang 205",
  },
  {
    title: "Basis Data",
    participant: "Muhammad Farrel Putra Rifani",
    day: "Jumat",
    startTime: "08:00",
    endTime: "10:00",
    room: "Ruang 301",
  },
  {
    title: "Basis Data",
    participant: "Hansel Melkior Leslie",
    day: "Senin",
    startTime: "08:30",
    endTime: "10:30",
    room: "Ruang 303",
  },
  {
    title: "Rekayasa Perangkat Lunak",
    participant: "Hansel Melkior Leslie",
    day: "Selasa",
    startTime: "13:00",
    endTime: "15:00",
    room: "Ruang 305",
  },
  {
    title: "Keamanan Informasi",
    participant: "Hansel Melkior Leslie",
    day: "Rabu",
    startTime: "09:30",
    endTime: "11:30",
    room: "Ruang 204",
  },
  {
    title: "Pemrograman Berbasis Web",
    participant: "Hansel Melkior Leslie",
    day: "Kamis",
    startTime: "13:00",
    endTime: "15:00",
    room: "Lab Komputer 1",
  },
];

export default function JadwalKelompok() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<ModalJadwal | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const loadJadwal = useCallback(async (): Promise<CardJadwal[]> => {
    return dummyJadwalMahasiswa;
  }, []);

  function addOneHour(time: string): string {
    const [hour, minute] = time.split(":").map(Number);
    const totalMinutes = hour * 60 + minute + 60;

    const endHour = Math.floor(totalMinutes / 60);
    const endMinute = totalMinutes % 60;

    return `${String(endHour).padStart(2, "0")}:${String(endMinute).padStart(2, "0")}`;
  }

  function openScheduleDialog(slot: ModalJadwal) {
    setSelectedSlot(slot);
    setSelectedDate("");
    setStartTime(slot.startTime);
    setEndTime(addOneHour(slot.startTime));
    setIsDialogOpen(true);
  }

  const timeOptions = Array.from({ length: 25 }, (_, index) => {
    const totalMinutes = 6 * 60 + index * 30;
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;

    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  });

  const duration = (() => {
    if (!startTime || !endTime) return 0;
    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);
    return endHour * 60 + endMinute - (startHour * 60 + startMinute);
  })();

  function formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (hours === 0) return `${remainingMinutes} menit`;
    if (remainingMinutes === 0) return `${hours * 60} menit`;
    return `${hours * 60 + remainingMinutes} menit`;
  }

  return (
    <div className="p-8 flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-wide">Jadwal Kelompok</h1>
      </header>

      <main>
        <div className="flex flex-wrap items-center gap-6 mb-4 px-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-white border border-gray-300 shrink-0" />
            <span className="text-sm text-500">Tidak ada bentrok jadwal</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-[#FFFBEB] border border-[#FDE68A] shrink-0" />
            <span className="text-sm text-500">Terdapat bentrok jadwal</span>
          </div>
        </div>
        <KalenderTubes
          fetchSchedules={loadJadwal}
          onSlotClick={openScheduleDialog}
        />
      </main>

      {/* modapl */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);

          if (!open) {
            setSelectedSlot(null);
            setSelectedDate("");
            setStartTime("");
            setEndTime("");
          }
        }}
      >
        <DialogContent className="sm:max-w-[500px] p-0 gap-0 overflow-hidden rounded-2xl">
          <DialogHeader className="px-7 pt-7 pb-5 border-b">
            <DialogTitle className="text-xl font-bold">
              Tambah Jadwal Presentasi
            </DialogTitle>

            <DialogDescription className="text-sm text-gray-500">
              Atur tanggal dan waktu pelaksanaan presentasi tugas besar.
            </DialogDescription>
          </DialogHeader>

          <div className="px-7 py-6 flex flex-col gap-5">
            <div>
              <h3 className="text-m font-semibold mb-4">Detail Jadwal</h3>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">Tanggal</label>

                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="mt-5">
                <label className="text-sm font-medium">Waktu</label>

                <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <select
                    value={startTime}
                    onChange={(e) => {
                      const newStartTime = e.target.value;
                      setStartTime(newStartTime);

                      if (endTime <= newStartTime) {
                        setEndTime(addOneHour(newStartTime));
                      }
                    }}
                    className="h-12 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
                  >
                    {timeOptions.map((time) => (
                      <option key={time} value={time}>
                        {time.replace(":", ".")}
                      </option>
                    ))}
                  </select>
                  <ArrowRight className="h-5 w-5 text-gray-400" />

                  <select
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="h-12 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
                  >
                    {timeOptions
                      .filter((time) => time > startTime)
                      .map((time) => (
                        <option key={time} value={time}>
                          {time.replace(":", ".")}
                        </option>
                      ))}
                  </select>
                </div>

                <p className="mt-2 text-sm text-gray-500">
                  Durasi: {duration > 0 ? formatDuration(duration) : "-"}
                </p>
              </div>
            </div>

            {/* Peringatan Bentrok */}
            {selectedSlot?.isConflict && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <div className="flex items-center gap-3">
                  <TriangleAlert className="h-5 w-5 shrink-0 text-amber-700" />

                  <p className="text-sm font-semibold text-amber-900">
                    Terdapat anggota kelompok yang bentrok
                  </p>
                </div>

                <div className="mt-3 flex flex-col gap-3">
                  {selectedSlot.conflictingSchedules.map((schedule, index) => (
                    <div
                      key={index}
                      className="w-full rounded-lg border border-amber-200 bg-white/50 px-2 py-4"
                    >
                      <p className="text-sm font-semibold text-amber-900">
                        {schedule.participant}
                      </p>

                      <p className="mt2 text-sm leading-relaxed text-amber-800">
                        Memiliki jadwal{" "}
                        <span className="font-semibold">{schedule.title}</span>{" "}
                        pada pukul{" "}
                        <span className="font-semibold">
                          {schedule.startTime} – {schedule.endTime}
                        </span>
                        {schedule.room && ` di ${schedule.room}`}.
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="border-t bg-gray-50 px-7 py-5 sm:justify-end">
            <Button variant="outline" className="rounded-xl px-5">
              Batal
            </Button>

            <Button
              disabled={
                !selectedDate || !startTime || !endTime || duration <= 0
              }
              className="rounded-xl bg-blue-600 px-5 hover:bg-blue-700"
            >
              <span className="flex items-center gap-2">
                <CalendarPlus className="h-4 w-4" />
                Jadwalkan
              </span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
