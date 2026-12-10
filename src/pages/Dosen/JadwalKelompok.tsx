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
import { Input } from "@/components/ui/input";
import { ArrowRight, TriangleAlert, CalendarPlus } from "lucide-react";

const dummyJadwalMahasiswa: CardJadwal[] = [
  {
    title: "Basis Data",
    participant: "Kumara Ivan Anuraga",
    day: "Senin",
    startTime: "08:00",
    endTime: "10:00",
    location: "Ruang 301",
  },
  {
    title: "Pemrograman Berbasis Web",
    participant: "Kumara Ivan Anuraga",
    day: "Selasa",
    startTime: "10:00",
    endTime: "12:00",
    location: "Lab Komputer 1",
  },
  {
    title: "Sistem Operasi",
    participant: "Kumara Ivan Anuraga",
    day: "Rabu",
    startTime: "09:00",
    endTime: "11:00",
    location: "Ruang 204",
  },
  {
    title: "Keamanan Informasi",
    participant: "Kumara Ivan Anuraga",
    day: "Kamis",
    startTime: "13:00",
    endTime: "15:00",
    location: "Ruang 305",
  },
  {
    title: "Matematika Diskrit",
    participant: "Muhammad Farrel Putra Rifani",
    day: "Senin",
    startTime: "09:00",
    endTime: "11:00",
    location: "Ruang 302",
  },
  {
    title: "Pemrograman Berbasis Web",
    participant: "Muhammad Farrel Putra Rifani",
    day: "Selasa",
    startTime: "10:30",
    endTime: "12:30",
    location: "Lab Komputer 2",
  },
  {
    title: "Sistem Operasi",
    participant: "Muhammad Farrel Putra Rifani",
    day: "Rabu",
    startTime: "13:00",
    endTime: "15:00",
    location: "Ruang 205",
  },
  {
    title: "Basis Data",
    participant: "Muhammad Farrel Putra Rifani",
    day: "Jumat",
    startTime: "08:00",
    endTime: "10:00",
    location: "Ruang 301",
  },
  {
    title: "Basis Data",
    participant: "Hansel Melkior Leslie",
    day: "Senin",
    startTime: "08:30",
    endTime: "10:30",
    location: "Ruang 303",
  },
  {
    title: "Rekayasa Perangkat Lunak",
    participant: "Hansel Melkior Leslie",
    day: "Selasa",
    startTime: "13:00",
    endTime: "15:00",
    location: "Ruang 305",
  },
  {
    title: "Keamanan Informasi",
    participant: "Hansel Melkior Leslie",
    day: "Rabu",
    startTime: "09:30",
    endTime: "11:30",
    location: "Ruang 204",
  },
  {
    title: "Pemrograman Berbasis Web",
    participant: "Hansel Melkior Leslie",
    day: "Kamis",
    startTime: "13:00",
    endTime: "15:00",
    location: "Lab Komputer 1",
  },
];

export default function JadwalKelompok() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<ModalJadwal | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [location, setLocation] = useState("");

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
    setLocation("");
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
    return `${minutes} menit`;
  }

  return (
    <div className="relative flex flex-col gap-8 p-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-wide">Jadwal Kelompok</h1>
      </header>

      <main>
        <div className="mb-4 flex flex-wrap items-center gap-6 px-1">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 shrink-0 rounded-sm border border-gray-300 bg-white" />
            <span className="text-sm text-500">Tidak ada bentrok jadwal</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="h-3 w-3 shrink-0 rounded-sm border border-[#FDE68A] bg-[#FFFBEB]" />
            <span className="text-sm text-500">Terdapat bentrok jadwal</span>
          </div>
        </div>
        <KalenderTubes
          fetchSchedules={loadJadwal}
          onSlotClick={openScheduleDialog}
        />
      </main>

      {/* Dialog untuk mengatur jadwal presentasi */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);

          if (!open) {
            setSelectedSlot(null);
            setSelectedDate("");
            setStartTime("");
            setEndTime("");
            setLocation("");
          }
        }}
      >
        <DialogContent className="max-h-[90vh] gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[500px]">
          <DialogHeader className="border-b px-7 pb-5 pt-7">
            <DialogTitle className="text-xl font-bold">
              Tambah Jadwal Presentasi
            </DialogTitle>

            <DialogDescription className="text-sm text-gray-500">
              Atur tanggal dan waktu pelaksanaan presentasi tugas besar.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 overflow-y-auto px-7 py-6">
            <div className="flex flex-col gap-5">
              <section className="flex flex-col gap-4">
                <h3 className="font-semibold">Detail Jadwal</h3>
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="schedule-date"
                    className="text-sm font-medium"
                  >
                    Tanggal
                  </label>
                  <input
                    id="schedule-date"
                    type="date"
                    value={selectedDate}
                    onChange={(event) => setSelectedDate(event.target.value)}
                    className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium">Waktu</label>
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <select
                      aria-label="Waktu mulai"
                      value={startTime}
                      onChange={(event) => {
                        const nextStartTime = event.target.value;
                        setStartTime(nextStartTime);
                        if (endTime <= nextStartTime) {
                          setEndTime(addOneHour(nextStartTime));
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
                    <ArrowRight
                      aria-hidden="true"
                      className="h-5 w-5 text-gray-400"
                    />
                    <select
                      aria-label="Waktu selesai"
                      value={endTime}
                      onChange={(event) => setEndTime(event.target.value)}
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
                  <p className="text-sm text-gray-500">
                    Durasi: {duration > 0 ? formatDuration(duration) : "-"}
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="schedule-location"
                    className="text-sm font-medium"
                  >
                    Ruangan
                  </label>
                  <Input
                    id="schedule-location"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="Contoh: Ruang TA 1"
                    className="h-10"
                  />
                </div>
              </section>

              {selectedSlot?.isConflict && (
                <section className="max-h-36 overflow-y-auto rounded-xl border border-amber-200 bg-amber-50 p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <div className="flex items-center gap-3">
                    <TriangleAlert className="h-5 w-5 shrink-0 text-amber-700" />
                    <p className="text-sm font-semibold text-amber-900">
                      Terdapat anggota kelompok yang bentrok
                    </p>
                  </div>
                  <div className="mt-3 flex flex-col gap-3">
                    {selectedSlot.conflictingSchedules.map(
                      (schedule, index) => (
                        <div
                          key={`${schedule.participant}-${schedule.title}-${index}`}
                          className="w-full rounded-lg border border-amber-200 bg-white/50 px-2 py-4"
                        >
                          <p className="text-sm font-semibold text-amber-900">
                            {schedule.participant}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-amber-800">
                            Memiliki jadwal{" "}
                            <span className="font-semibold">
                              {schedule.title}
                            </span>{" "}
                            pada pukul{" "}
                            <span className="font-semibold">
                              {schedule.startTime} – {schedule.endTime}
                            </span>
                            {schedule.location && ` di ${schedule.location}`}.
                          </p>
                        </div>
                      ),
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>

          <DialogFooter className="border-t bg-gray-50 px-7 py-5 sm:justify-end">
            <DialogClose
              render={<Button variant="outline" className="rounded-xl px-5" />}
            >
              Batal
            </DialogClose>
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
